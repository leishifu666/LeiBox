import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';
import sharp from 'sharp';

const hash = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 24);
const notice = text => text.replace(/\/\*(?!\!)([\s\S]*?)\*\//g, (comment, body) => /license|copyright|\bOFL\b/i.test(body) ? '/*!' + body + '*/' : comment);

/** Compile a separate, versioned website delivery; never rewrite downloadable originals. */
export async function buildSiteMotion({ root = process.cwd(), slugs } = {}) {
  root = path.resolve(root);
  const folder = path.join(root, 'public/assets/motion');
  await fs.mkdir(folder, { recursive: true });
  if (await fs.realpath(folder) !== folder) throw new Error('Motion output must not be a symlink');
  const viewportPlayback = new Set();
  if (!slugs) {
    const entries = JSON.parse(await fs.readFile(path.join(root, 'src/data/interaction-previews.json'), 'utf8'))
      .filter(entry => !entry.native)
      .map(entry => ({ ...entry, slug: entry.href.split('/').pop() }));
    slugs = entries.map(entry => entry.slug);
    for (const entry of entries) if (entry.viewportPlayback) viewportPlayback.add(entry.slug);
  }
  const output = { schemaVersion: 1, chineseFontStylesheet: '', components: {} };
  const lengths = new Map(), images = new Map();
  async function asset(bytes, extension, prefix = '') {
    bytes = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
    const url = `/assets/motion/${prefix}${hash(bytes)}.${extension}`;
    const target = path.join(root, 'public', url);
    // Byte-for-byte hashes make old releases safe to retain and share.
    await fs.writeFile(target, bytes);
    lengths.set(url, /^(?:js|css|html)$/.test(extension) ? gzipSync(bytes).length : bytes.length);
    return url;
  }
  async function compile(source, slug, variant) {
    const resources = new Set();
    const deferredResources = new Set();
    let modelPortrait = 0;
    let html = source;
    // The card player marks its srcdoc before the external script runs. Keep
    // the same cached URL and the full WebGL renderer for the detail page.
    if (slug === 'elemental-card-carousel' || slug === 'focus-switch') {
      const preview = "document.documentElement.hasAttribute('data-leibox-motion-preview')";
      html = slug === 'elemental-card-carousel'
        ? html.replace("let gl = glCanvas.getContext('webgl2'", `let gl = ${preview} ? null : glCanvas.getContext('webgl2'`)
        : html.replace("const FORCE_NOGL = QS.has('nogl')", `const FORCE_NOGL = ${preview} || QS.has('nogl')`);
      if (html === source) throw new Error(`Missing preview renderer switch in ${slug}`);
    }
    if (slug === 'glass-folder') {
      // Keep the original driver, CSS and the downloadable builds independent
      // of the website's card-to-detail transition.
      const staging = await fs.readFile(new URL('./glass-folder-paint.js', import.meta.url), 'utf8');
      const hook = 'enter.observe(root);';
      if (!html.includes(hook) || !html.includes('<script>')) throw new Error('Missing glass folder entry hook');
      html = html.replace(hook, 'whenFolderVisible(() => enter.observe(root));')
        .replace('<script>', () => `<script data-leibox-staged-paint>\n${staging}\n`);
    }
    if (slug === 'blister-dropdown') {
      // Ship the original Tailwind utilities without a blocking Play CDN script.
      const utilities = await fs.readFile(path.join(root, 'src/lib/motion-core/blister-dropdown-tailwind.css'), 'utf8');
      // Keep the original controls available to the hover replay, but out of the demo UI.
      const demoStyles = '.studio-stage > :is(header, footer) { display: none; }';
      html = html.replace('<script src="https://cdn.tailwindcss.com/3.4.17"></script>', () => `<style>${utilities}\n${demoStyles}</style>`);
    }
    const googleFonts = /@import\s+url\(["']?https:\/\/fonts\.googleapis\.com[^)]*\)\s*;/gi;
    if (googleFonts.test(html)) {
      const localFont = await fs.readFile(path.join(root, 'src/lib/ShareInvite/share-invite.css'), 'utf8');
      const license = localFont.match(/^\s*\/\*[\s\S]*?\*\//)?.[0] || '';
      const faces = [...localFont.matchAll(/@font-face\s*\{[^}]*\}/g)].map(match => match[0].replaceAll('ShareInviteInter', 'Inter')).join('\n');
      if (!faces) throw new Error('Missing licensed local Inter font');
      html = html.replace(googleFonts, '').replace(/<\/head>/i, `<style>${license}\n${faces}</style></head>`);
    }
    const urls = [...new Set([...html.matchAll(/data:([\w.+-]+\/[\w.+-]+);base64,[A-Za-z0-9+/=]+/g)].map(match => match[0]))];
    for (const url of urls) {
      const mime = url.slice(5, url.indexOf(';'));
      const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      if (/font|woff|opentype/i.test(mime)) {
        const extension = /woff2/i.test(mime) ? 'woff2' : 'woff';
        const font = await asset(bytes, extension);
        resources.add(font); html = html.split(url).join(font);
      } else if (/^image\/(?:png|jpeg|webp)$/.test(mime)) {
        if (slug === 'dot-status' && mime === 'image/webp') {
          // The 4x sprite atlas renders 60px cells. Serve 2x cells on the website
          // while retaining full-resolution artwork in the offline packages.
          const encoded = await sharp(bytes).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 88, alphaQuality: 100, effort: 4 }).toBuffer();
          html = html.split(url).join('data:image/webp;base64,' + encoded.toString('base64'));
          continue;
        }
        if (slug === 'model-ring-lookbook' && mime === 'image/webp') {
          const metadata = await sharp(bytes).metadata();
          if (metadata.height >= 1400) {
            const portrait = await asset(bytes, 'webp');
            // Only the selected model requests the full portrait at mount.
            // Other models keep their small individual previews until selected.
            (modelPortrait++ === 0 ? resources : deferredResources).add(portrait);
            html = html.split(url).join(portrait);
            continue;
          }
        }
        if (slug === 'blister-dropdown' && mime === 'image/png') {
          // Its canvas only renders particles. Reuse each original PNG across the
          // stationary pockets and flying capsule without resampling any pixels.
          const image = await asset(bytes, 'png');
          resources.add(image); html = html.split(url).join(image);
          continue;
        }
        const width = slug === 'crumpled-paper' || slug === 'brand-poster-cards' ? 800 : slug === 'album-cover-tunnel' ? 512 : slug === 'spider-music-player' ? 480 : 1024;
        const key = hash(bytes) + ':' + width;
        if (!images.has(key)) images.set(key, (async () => {
          const meta = await sharp(bytes).metadata();
          if (meta.pages > 1 || (mime === 'image/webp' && meta.width <= width)) return url;
          const encoded = await sharp(bytes).resize({ width, withoutEnlargement: true }).webp({ quality: 88, effort: 5, lossless: mime === 'image/png' }).toBuffer();
          return encoded.length < bytes.length ? 'data:image/webp;base64,' + encoded.toString('base64') : url;
        })());
        html = html.split(url).join(await images.get(key));
      }
    }
    // Keep images origin-clean in opaque sandboxed frames, but put their bytes
    // in the versioned script rather than inflating the initial HTML document.
    const markupImages = [];
    // Script templates can mount later in a shadow root. The document-level
    // image loader cannot reach those nodes, so keep their sources intact.
    html = html.replace(/<script\b[\s\S]*?<\/script\s*>|<img\b[^>]*>/gi, tag => {
      if (/^<script\b/i.test(tag)) return tag;
      const source = tag.match(/\bsrc\s*=\s*(["'])(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)\1/i);
      if (!source) return tag;
      const index = markupImages.push(source[2]) - 1;
      return tag.replace(source[0], `data-motion-image="${index}"`);
    });
    if (markupImages.length) {
      html = html.replace(/<\/body>/i, () => `<script>{const images=${JSON.stringify(markupImages)};document.querySelectorAll('img[data-motion-image]').forEach(image=>{image.src=images[Number(image.dataset.motionImage)];image.removeAttribute('data-motion-image');});}</script></body>`);
    }
    // Font files use CORS; original bytes and license notices remain intact.
    const styles = [...html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)];
    for (const match of styles) {
      const result = await transform(notice(match[2]), { loader: 'css', minify: true, legalComments: 'inline' });
      const url = await asset(result.code, 'css'); resources.add(url);
      html = html.replace(match[0], `<link rel="stylesheet" href="${url}">`);
    }
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const match of scripts) {
      if (/\bsrc\s*=/.test(match[1]) || !match[2].trim() || /type\s*=\s*["'](?:application|text)\//i.test(match[1])) continue;
      const result = await transform(notice(match[2]), { loader: 'js', target: 'es2020', minify: true, legalComments: 'inline' });
      const url = await asset(result.code, 'js'); resources.add(url);
      // Classic scripts keep their original execution order and global scope.
      html = html.replace(match[0], `<script${match[1]} src="${url}"></script>`);
    }
    const url = await asset(html, 'html', `${slug}${variant ? '-preview' : ''}-`);
    return { url, resources: [...resources], deferredResources: [...deferredResources], gzipBytes: lengths.get(url), totalGzipBytes: lengths.get(url) + [...resources].reduce((sum, ref) => sum + lengths.get(ref), 0) };
  }
  for (const slug of slugs) {
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Invalid motion slug: ${slug}`);
    const original = await fs.readFile(path.join(root, 'public/motion', `${slug}.html`), 'utf8');
    // The existing album scene already supports progressive texture upgrades.
    // Both website surfaces can share it; the full-resolution offline file remains.
    const siteSource = slug === 'album-cover-tunnel' || slug === 'model-ring-lookbook'
      ? await fs.readFile(path.join(root, 'public/motion', `${slug}-preview.html`), 'utf8') : original;
    const document = await compile(siteSource, slug, false);
    const deferred = [...new Set([...document.deferredResources, ...[...siteSource.matchAll(/\/assets\/optimized\/album-cover-tunnel-textures-[a-f0-9]{12}\.js/g)].map(match => match[0])])];
    const deferredBytes = (await Promise.all(deferred.map(async url => lengths.get(url) ?? gzipSync(await fs.readFile(path.join(root, 'public', url))).length))).reduce((sum, size) => sum + size, 0);
    output.components[slug] = { documentUrl: document.url, previewUrl: document.url, originalGzipBytes: gzipSync(original).length, documentGzipBytes: document.gzipBytes, initialGzipBytes: document.totalGzipBytes, totalGzipBytes: document.totalGzipBytes + deferredBytes, deferredResources: deferred, resources: document.resources };
  }
  output.chineseFontStylesheet = await asset(await fs.readFile(path.join(root, 'public/fonts/han-sans.css')), 'css');
  const client = { chineseFontStylesheet: output.chineseFontStylesheet, components: Object.fromEntries(Object.entries(output.components).map(([slug, entry]) => [slug, {
    documentUrl: entry.documentUrl, previewUrl: entry.previewUrl, ...(viewportPlayback.has(slug) ? { viewportPlayback: true } : {}),
  }])) };
  await fs.mkdir(path.join(root, 'src/data'), { recursive: true });
  await fs.writeFile(path.join(root, 'src/data/site-motion.json'), JSON.stringify(client, null, 2) + '\n');
  await fs.writeFile(path.join(root, 'public/site-motion-manifest.json'), JSON.stringify(output, null, 2) + '\n');
  // A new export must not republish obsolete build files indefinitely. Remote
  // retirement remains subject to the deployment grace period and rollback set.
  for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
    if (entry.isFile() && /^(?:[a-z0-9-]+-)?[a-f0-9]{24}\.(?:html|js|css|woff2?|png|webp)$/.test(entry.name) && !lengths.has('/assets/motion/' + entry.name)) {
      await fs.unlink(path.join(folder, entry.name));
    }
  }
  console.log(`Built ${slugs.length} versioned site documents; offline HTML and framework packages retained.`);
  return output;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildSiteMotion();
