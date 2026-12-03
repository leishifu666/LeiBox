import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { build } from 'esbuild';

// Use the production TypeScript and its real asset manifest without rewriting imports.
const result = await build({ entryPoints: ['src/lib/site-fonts.ts'], bundle: true, write: false, format: 'cjs', platform: 'node', target: 'es2020' });
const compiled = result.outputFiles[0].text;
function fixture(connection, readyState = 'loading') {
  const module = { exports: {} };
  vm.runInNewContext(compiled, { module, exports: module.exports });
  const api = module.exports;
  const timers = new Map();
  const idles = new Map();
  let id = 0;
  const window = Object.assign(new EventTarget(), {
    navigator: { onLine: true, connection },
    setTimeout(fn, delay) { timers.set(++id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    requestIdleCallback(fn) { idles.set(++id, fn); return id; },
    cancelIdleCallback(id) { idles.delete(id); },
  });
  const links = [];
  const document = Object.assign(new EventTarget(), {
    defaultView: window, readyState, visibilityState: 'visible',
    documentElement: { dataset: { locale: 'zh' } },
    getElementById(id) { return links.find(link => link.id === id); },
    createElement() { return {}; },
    head: { appendChild(link) { links.push(link); } },
  });
  return { api, document, window, links, timers, idles,
    fireTimers() { for (const [id, { fn }] of [...timers]) { timers.delete(id); fn(); } },
    fireIdle() { for (const [id, fn] of [...idles]) { idles.delete(id); fn(); } },
  };
}

test('bootstrap resolves English and storage failure without requesting Chinese fonts', () => {
  const { api } = fixture();
  for (const stored of ['en', 'zh', 'denied']) {
    const document = { documentElement: { dataset: {} } };
    vm.runInNewContext(api.FONT_BOOTSTRAP_SCRIPT, { document, localStorage: { getItem() { if (stored === 'denied') throw Error(); return stored; } } });
    assert.equal(document.documentElement.dataset.locale, stored === 'en' ? 'en' : 'zh');
  }
});

test('initial load, sustained quiet period and browser idle all precede a single font request', () => {
  const f = fixture();
  f.api.loadChineseFonts(f.document);
  assert.equal(f.links.length, 0);
  assert.equal(f.timers.size, 0);
  f.document.readyState = 'complete';
  f.window.dispatchEvent(new Event('load'));
  assert.equal([...f.timers.values()][0].delay, 15000);
  const previousTimer = [...f.timers.keys()][0];
  f.window.dispatchEvent(new Event('scroll'));
  assert(!f.timers.has(previousTimer));
  f.fireTimers();
  assert.equal(f.links.length, 0);
  f.window.dispatchEvent(new Event('keydown'));
  assert.equal(f.idles.size, 0, 'activity cancels pending idle work');
  f.fireTimers(); f.fireIdle();
  assert.equal(f.links.length, 1);
  assert.match(f.links[0].href, /^\/assets\/motion\/[a-f0-9]+\.css$/);
  assert.equal(f.links[0].fetchPriority, 'low');
  f.api.loadChineseFonts(f.document);
  f.window.dispatchEvent(new Event('scroll'));
  assert.equal(f.timers.size, 0);
});

test('save-data, slow connections, offline and hidden pages never schedule fonts', () => {
  for (const settings of [{ saveData: true }, { effectiveType: '3g' }, { downlink: 4 }, { rtt: 200 }]) {
    const f = fixture(Object.assign(new EventTarget(), settings), 'complete');
    f.api.loadChineseFonts(f.document);
    assert.equal(f.timers.size, 0);
    assert.equal(f.links.length, 0);
  }
  for (const state of ['offline', 'hidden', 'en']) {
    const f = fixture(undefined, 'complete');
    if (state === 'offline') f.window.navigator.onLine = false;
    if (state === 'hidden') f.document.visibilityState = 'hidden';
    if (state === 'en') f.document.documentElement.dataset.locale = 'en';
    f.api.loadChineseFonts(f.document);
    assert.equal(f.timers.size, 0);
  }
});

test('connection recovery waits afresh; cleanup cancels work on language switch/unmount', () => {
  const connection = Object.assign(new EventTarget(), { downlink: 4 });
  const f = fixture(connection, 'complete');
  const cleanup = f.api.loadChineseFonts(f.document);
  connection.downlink = 10;
  connection.dispatchEvent(new Event('change'));
  assert.equal(f.timers.size, 1);
  f.fireTimers();
  cleanup();
  assert.equal(f.idles.size, 0);
  connection.dispatchEvent(new Event('change'));
  f.window.dispatchEvent(new Event('load'));
  assert.equal(f.timers.size, 0);
  assert.equal(f.links.length, 0);
});

test('fallback without idle callback still waits full quiet period and rechecks locale', () => {
  const f = fixture(undefined, 'complete');
  delete f.window.requestIdleCallback;
  f.api.loadChineseFonts(f.document);
  f.document.documentElement.dataset.locale = 'en';
  f.fireTimers();
  assert.equal(f.links.length, 0);
});
