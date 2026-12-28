// Produce URL paths, including Next's flattened aliases, for the CDN purge
// adapter. The adapter must invalidate all query variants of each listed path.
export function changedRoutePaths(manifest) {
  const all = [...manifest.files, ...manifest.retired];
  const files = new Set(all.map(file => file.path));
  const paths = new Set();
  for (const { path, included } of all) {
    if (included === false || !path.startsWith('out/') || !path.endsWith('.txt')) continue;
    const url = path.slice(3);
    const segment = url.indexOf('/__next.');
    if (segment < 0 && !files.has(path.slice(0, -4) + '.html')) continue;
    if (url === '/404.txt' || /^\/(assets|motion|fonts|landing|api)\//.test(url)) continue;
    paths.add(url);
    if (segment >= 0) paths.add(url.slice(0, segment + 1) + url.slice(segment + 1).replaceAll('/', '.'));
  }
  return [...paths].sort();
}
