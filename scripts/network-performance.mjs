#!/usr/bin/env node

/**
 * Measure document and static-resource delivery for LeiBox.
 *
 * Examples:
 *   node scripts/network-performance.mjs --base https://leibox.pantoria.cn
 *   node scripts/network-performance.mjs --base http://127.0.0.1:3000 --json .tmp/network.json
 */

import fs from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";

const DEFAULT_ROUTES = [
  "/",
  "/components",
  "/docs/animations/glass-folder",
  "/docs/animations/liquid-glass-navigation",
];

function getArg(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

function numberArg(name, fallback) {
  const value = Number(getArg(name, fallback));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

const base = new URL(getArg("--base", "http://127.0.0.1:3000"));
const concurrency = Math.round(numberArg("--concurrency", 12));
const assetLimit = Math.round(numberArg("--asset-limit", 120));
const output = getArg("--json", `.tmp/network-${base.hostname}.json`);
const routes = (getArg("--routes", DEFAULT_ROUTES.join(",")) ?? "")
  .split(",")
  .map((route) => route.trim())
  .filter(Boolean);

function absoluteUrl(value) {
  try {
    const url = new URL(value, base);
    return url.origin === base.origin ? url : null;
  } catch {
    return null;
  }
}

function resourceUrls(html) {
  const values = [];
  const pattern = /<(?:script|link|img|source|video|audio)\b[^>]+(?:src|href|poster)\s*=\s*["']([^"']+)["'][^>]*>/gi;
  for (const match of html.matchAll(pattern)) {
    const url = absoluteUrl(match[1]);
    if (!url || url.pathname === "/" || url.pathname.endsWith(".html")) continue;
    if (url.pathname === "/true" || url.pathname === "/false") continue;
    if (!url.pathname.includes(".") && !/^\/(?:_next|assets|motion|fonts)\//.test(url.pathname)) continue;
    if (/^(?:mailto|tel|#|data|blob|javascript):/i.test(match[1])) continue;
    url.hash = "";
    values.push(url.href);
  }
  return [...new Set(values)].slice(0, assetLimit);
}

function header(headers, name) {
  return headers.get(name) ?? "";
}

async function request(url, options = {}) {
  const started = performance.now();
  let response;
  try {
    response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
      headers: {
        "user-agent": "LeiBox-network-performance/1.0",
        accept: options.accept ?? "*/*",
        ...(options.headers ?? {}),
      },
    });
    const firstByte = performance.now();
    const body = await response.arrayBuffer();
    const ended = performance.now();
    return {
      url,
      ok: response.ok,
      status: response.status,
      ttfbMs: Math.round(firstByte - started),
      totalMs: Math.round(ended - started),
      bytes: body.byteLength,
      contentLength: Number(header(response.headers, "content-length")) || null,
      type: header(response.headers, "content-type").split(";", 1)[0],
      encoding: header(response.headers, "content-encoding") || "identity",
      cache: header(response.headers, "cache-control"),
      age: header(response.headers, "age"),
      server: header(response.headers, "server"),
      xCache: header(response.headers, "x-cache"),
      cfCacheStatus: header(response.headers, "cf-cache-status"),
      etag: header(response.headers, "etag"),
      error: null,
      body: options.readBody ? new TextDecoder().decode(body) : undefined,
    };
  } catch (error) {
    return {
      url,
      ok: false,
      status: 0,
      ttfbMs: null,
      totalMs: Math.round(performance.now() - started),
      bytes: 0,
      contentLength: null,
      type: "",
      encoding: "",
      cache: "",
      age: "",
      server: "",
      xCache: "",
      cfCacheStatus: "",
      etag: "",
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function mapLimit(items, worker, limit) {
  const result = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      result[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length || 1) }, run));
  return result;
}

async function measureRoute(route) {
  const url = new URL(route, base).href;
  const cold = await request(url, { accept: "text/html", readBody: true });
  const warm = await request(url, { accept: "text/html", readBody: true });
  const variant = new URL(url);
  variant.searchParams.set("_rsc", "network-performance");
  const rsc = await request(variant.href, {
    accept: "*/*",
    headers: { RSC: "1", "Next-Router-Prefetch": "1" },
  });
  // The static export also serves explicit route files on client navigation.
  const exported = new URL(variant);
  exported.pathname = (exported.pathname.replace(/\/$/, "") || "/index") + ".txt";
  const exportedRsc = [];
  for (let i = 0; i < 2; i++) {
    const sample = await request(exported.href, { headers: { RSC: "1" } });
    if (sample.ok && sample.type !== "text/x-component") {
      sample.ok = false;
      sample.error = `Expected route data, received ${sample.type}`;
    }
    exportedRsc.push(sample);
  }
  const assets = cold.body ? resourceUrls(cold.body) : [];
  const assetResults = await mapLimit(assets, (asset) => request(asset), concurrency);
  const successful = assetResults.filter((item) => item.ok);
  const byType = {};
  for (const item of successful) {
    const key = item.type || "unknown";
    byType[key] = (byType[key] ?? 0) + item.bytes;
  }
  const largest = [...successful]
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 10)
    .map((item) => ({
      path: new URL(item.url).pathname,
      bytes: item.bytes,
      ms: item.totalMs,
      type: item.type,
      encoding: item.encoding,
      cache: item.cache,
      cfCacheStatus: item.cfCacheStatus,
    }));
  const stripBody = ({ body: _body, ...summary }) => summary;
  return {
    route,
    document: { cold: stripBody(cold), warm: stripBody(warm), rsc, exportedRsc },
    assetCount: assets.length,
    assetOk: successful.length,
    assetFailed: assetResults.length - successful.length,
    assetBytes: successful.reduce((sum, item) => sum + item.bytes, 0),
    byType,
    largest,
    assets: assetResults,
  };
}

const started = new Date().toISOString();
const results = [];
for (const route of routes) {
  console.error(`measuring ${route} ...`);
  results.push(await measureRoute(route));
}

const report = {
  started,
  base: base.origin,
  routes,
  concurrency,
  assetLimit,
  results,
};

if (output) {
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
}

for (const result of results) {
  const { cold, warm, rsc } = result.document;
  console.log(
    `${result.route.padEnd(42)} ` +
      `cold ${String(cold.status).padStart(3)} ${String(cold.totalMs).padStart(5)}ms ` +
      `warm ${String(warm.totalMs).padStart(5)}ms ` +
      `rsc ${String(rsc.totalMs).padStart(5)}ms ` +
      `html ${String(cold.bytes).padStart(8)}B ` +
      `assets ${String(result.assetCount).padStart(3)} ` +
      `asset-bytes ${String(result.assetBytes).padStart(10)}B`,
  );
  console.log(`  largest: ${result.largest.map((item) => `${item.path}=${item.bytes}B`).join(" | ")}`);
  console.log(`  simulated RSC: ${rsc.status} ${rsc.bytes}B ${rsc.cache} ${rsc.xCache}`);
  for (const row of result.document.exportedRsc) {
    console.log(`  exported RSC: ${row.status} TTFB ${row.ttfbMs}ms total ${row.totalMs}ms ${row.cache} ${row.xCache} ${row.error ?? ""}`);
  }
}

const failed = results.flatMap((result) => [result.document.cold, result.document.warm, result.document.rsc, ...result.document.exportedRsc, ...result.assets])
  .filter((item) => !item.ok);
if (failed.length) {
  console.error(`\n${failed.length} request(s) failed.`);
  process.exitCode = 1;
}
