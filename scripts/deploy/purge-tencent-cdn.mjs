import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

// Opt-in adapter for Tencent Cloud CDN, not EdgeOne. Only use after the edge
// key for exported RSC files has been verified to ignore the _rsc parameter.
export async function purgeTencentRoutes({ origin, paths }, execute = run) {
  if (origin !== 'https://leibox.pantoria.cn' || !Array.isArray(paths)) throw new Error('Invalid CDN target');
  const urls = [...new Set(paths)].map(path => {
    if (typeof path !== 'string' || !/^\/[\w!.$/-]+\.txt$/.test(path) || path.includes('//') ||
        path.split('/').some(part => part.startsWith('.')) || path.length > 1024) {
      throw new Error('Invalid exported route path');
    }
    return origin + path;
  });
  // Leave headroom for JSON quoting under the Windows command line limit.
  for (let offset = 0; offset < urls.length;) {
    const batch = [];
    let size = 0;
    while (offset < urls.length && batch.length < 1000 && size + urls[offset].length < 20000) {
      size += urls[offset].length + 6;
      batch.push(urls[offset++]);
    }
    const { stdout } = await execute('tccli', [
      'cdn', 'PurgeUrlsCache', '--cli-input-json', JSON.stringify({ Urls: batch }), '--output', 'json',
    ], { windowsHide: true, timeout: 30000 });
    const result = JSON.parse(stdout);
    const response = result.Response ?? result;
    if (response.Error || !response.TaskId) throw new Error('CDN did not acknowledge the route purge');
    console.log('CDN purge submitted', response.TaskId, batch.length);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(await readFile(process.argv[2], 'utf8'));
  await purgeTencentRoutes(manifest);
}
