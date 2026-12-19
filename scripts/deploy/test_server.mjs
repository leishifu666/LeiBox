import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {deploymentGitOptions} from './git-options.mjs';

test('Windows release Git bypasses stale proxies and overrides OpenSSL using command options', () => {
  const args = deploymentGitOptions({directGitHub: true}, 'win32');
  for (const setting of ['http.proxy=', 'http.https://github.com.proxy=', 'http.version=HTTP/1.1', 'http.sslBackend=schannel']) {
    const index = args.indexOf(setting);
    assert(index > 0 && args[index - 1] === '-c', setting);
  }
});

test('other platforms keep their TLS default; explicit backend overrides are validated', () => {
  assert.deepEqual(deploymentGitOptions({}, 'linux'), []);
  assert.deepEqual(deploymentGitOptions({gitSslBackend: 'openssl'}, 'win32'), ['-c', 'http.sslBackend=openssl']);
  assert.throws(() => deploymentGitOptions({gitSslBackend: 'insecure'}), /Invalid gitSslBackend/);
});

test('an explicit working proxy overrides stale global proxies and direct mode', () => {
  const proxy = 'http://127.0.0.1:7897';
  const args = deploymentGitOptions({gitProxy: proxy, directGitHub: true}, 'win32');
  assert(args.includes(`http.proxy=${proxy}`));
  assert(args.includes(`http.https://github.com.proxy=${proxy}`));
  assert(!args.includes('http.proxy='));
  assert(args.includes('http.sslBackend=schannel'));
  assert.throws(() => deploymentGitOptions({gitProxy: 'file:///tmp/proxy'}), /Invalid gitProxy/);
});

test('help and invalid release modes exit before any connection or publication', () => {
  const script = fileURLToPath(new URL('./server.mjs', import.meta.url));
  const help = spawnSync(process.execPath, [script, '--help'], {encoding: 'utf8'});
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /--check/);
  assert.doesNotMatch(help.stdout, /Deploying committed revision/);
  for (const args of [['--unknown'], ['--check', '--prepare-only']]) {
    const result = spawnSync(process.execPath, [script, ...args], {encoding: 'utf8'});
    assert.equal(result.status, 1);
    assert.match(result.stderr, /See --help/);
    assert.equal(result.stdout, '');
  }
});

test('CDN invalidation lists only changed or retired Flight files including flat aliases', async () => {
  const { changedRoutePaths } = await import('./route-purge.mjs');
  const paths = changedRoutePaths({
    files: [
      { path: 'out/components.html', included: false },
      { path: 'out/components.txt', included: true },
      { path: 'out/components/__next._head.txt', included: false },
      { path: 'out/robots.txt', included: true },
      { path: 'out/assets/motion/ignore.html', included: true },
      { path: 'out/docs/animations/a/__next.!shell/docs/$d$slug/__PAGE__.txt', included: true },
    ],
    retired: [{ path: 'out/docs/old.html' }, { path: 'out/docs/old.txt' }, { path: 'out/docs/old/__next._tree.txt' }],
  });
  assert.deepEqual(paths, [
    '/components.txt',
    '/docs/animations/a/__next.!shell.docs.$d$slug.__PAGE__.txt',
    '/docs/animations/a/__next.!shell/docs/$d$slug/__PAGE__.txt',
    '/docs/old.txt',
    '/docs/old/__next._tree.txt',
  ]);
});

test('Tencent CDN adapter validates the target and batches URL-only refreshes without a shell', async () => {
  const { purgeTencentRoutes } = await import('./purge-tencent-cdn.mjs');
  const origin = 'https://leibox.pantoria.cn';
  const paths = Array.from({ length: 450 }, (_, i) => '/docs/animations/example-' + i + '/__next.!shell.docs.$d$slug.__PAGE__.txt');
  const submitted = [];
  let calls = 0;
  const execute = async (command, args, options) => {
    assert.equal(command, 'tccli');
    assert.deepEqual(args.slice(0, 3), ['cdn', 'PurgeUrlsCache', '--cli-input-json']);
    assert(!options.shell);
    const { Urls } = JSON.parse(args[3]);
    assert(Urls.length <= 1000 && args[3].length < 22000);
    submitted.push(...Urls);
    return { stdout: JSON.stringify({ TaskId: 'test-' + (++calls) }) };
  };
  await purgeTencentRoutes({ origin, paths: [...paths, paths[0]] }, execute);
  assert(calls > 1);
  assert.deepEqual(submitted, paths.map(path => origin + path));
  await assert.rejects(purgeTencentRoutes({ origin: 'https://example.org', paths }, execute), /Invalid CDN target/);
  for (const path of ['//example.org/foo.txt', '/api/../example.txt', '/components.txt?key=value', '/components.html']) {
    await assert.rejects(purgeTencentRoutes({ origin, paths: [path] }, execute), /Invalid exported route/);
  }
  await assert.rejects(purgeTencentRoutes({ origin, paths: ['/components.txt'] }, async () => ({ stdout: '{}' })), /acknowledge/);
});
