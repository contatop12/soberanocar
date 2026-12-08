/**
 * Build do site: gera dist/ pronto para o Cloudflare Workers (Static Assets).
 *
 *   npm run build
 *
 * 1. imagens responsivas (AVIF/WebP/JPG) + manifesto
 * 2. fonte, CSS (Lightning CSS) e JS (esbuild) com hash no nome
 * 3. páginas HTML (templates em src/site/pages)
 * 4. sitemap.xml, robots.txt, llms.txt, llms-full.txt, manifest, _headers, ícones, OG
 * 5. mapa de imagens antigas do WordPress para o Worker
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { transform as cssTransform } from 'lightningcss';
import { build as esbuild } from 'esbuild';
import { processImages, variantFile } from './images.ts';
import { setManifest, entry } from '../src/site/img.ts';
import { assets, inline } from '../src/site/layout.ts';
import { services } from '../src/site/data.ts';
import * as home from '../src/site/pages/home.ts';
import * as service from '../src/site/pages/service.ts';
import { renderGallery, renderServices, renderPrivacy, render404 } from '../src/site/pages/other.ts';
import { sitemapXml, robotsTxt, llmsTxt, llmsFullTxt, webManifest, headersFile } from '../src/site/seo-files.ts';

const DIST = 'dist';
const t0 = performance.now();
const hash = (buf: Buffer | string) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);

async function write(rel: string, data: string | Buffer): Promise<void> {
  const file = path.join(DIST, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
}

await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
console.log('▸ build Soberano Car');

// 1. imagens
const manifest = await processImages(path.join(DIST, 'img'));
setManifest(manifest);

// 2a. fonte
const font = await fs.readFile('source/fonts/archivo-var.woff2');
assets.font = `/fonts/archivo.${hash(font)}.woff2`;
await write(assets.font, font);

// 2b. CSS
const cssSrc = (await fs.readFile('src/styles/main.css', 'utf8')).replace('__FONT__', assets.font);
const css = cssTransform({
  filename: 'main.css',
  code: Buffer.from(cssSrc),
  minify: true,
  errorRecovery: true,
  targets: { chrome: 105 << 16, safari: (15 << 16) | (4 << 8), firefox: 110 << 16 },
});
for (const w of css.warnings) console.warn(`  css aviso: ${w.message} (linha ${w.loc.line})`);
const cssBuf = Buffer.from(css.code);
inline.css = cssBuf.toString('utf8');

// 2c. JS
const js = await esbuild({
  entryPoints: ['src/client/main.ts'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2020'],
  write: false,
  legalComments: 'none',
});
const jsBuf = Buffer.from(js.outputFiles[0]!.contents);
assets.js = `/assets/main.${hash(jsBuf)}.js`;
await write(assets.js, jsBuf);

// 3. páginas
const pages: [string, string][] = [
  ['index.html', home.render()],
  ['servicos/index.html', renderServices()],
  ...services.map((s): [string, string] => [`servicos/${s.slug}/index.html`, service.render(s)]),
  ['antes-e-depois/index.html', renderGallery()],
  ['politica-de-privacidade/index.html', renderPrivacy()],
  ['404.html', render404()],
];
for (const [file, htmlDoc] of pages) await write(file, htmlDoc);

// 4. arquivos de SEO, ícones e imagens sociais
const lastmod = assets.builtAt.slice(0, 10);
await write('sitemap.xml', sitemapXml(lastmod));
await write('robots.txt', robotsTxt());
await write('llms.txt', llmsTxt());
await write('llms-full.txt', llmsFullTxt());
await write('manifest.webmanifest', webManifest());
await write('_headers', headersFile());
for (const f of await fs.readdir('source/icons')) await fs.copyFile(path.join('source/icons', f), path.join(DIST, f));
try {
  for (const f of await fs.readdir('source/og')) await write(`og/${f}`, await fs.readFile(path.join('source/og', f)));
} catch {
  console.warn('  aviso: source/og não existe — rode "npx tsx scripts/og.ts" para gerar as imagens sociais');
}

// 5. mapa de imagens antigas (WordPress) → novas, usado pelo Worker
const legacy: Record<string, string> = {};
for (const e of Object.values(manifest)) {
  const w = [...e.widths].reverse().find((x) => x <= 1280) ?? e.widths[0]!;
  legacy[e.name.toLowerCase()] = `/img/${variantFile(e, w, e.fallback)}`;
}
// nomes antigos que mudaram
legacy['logo-soberanocar'] = `/img/${variantFile(entry('logo-soberanocar'), 640, 'png')}`;
legacy['cropped-favicon'] = '/icon-512.png';
// ordem alfabética: o pipeline de imagens roda em paralelo e a ordem de chegada varia
const sortedLegacy = Object.fromEntries(Object.entries(legacy).sort(([a], [b]) => a.localeCompare(b)));
const legacyTs = `// Gerado por scripts/build.ts — não editar à mão.\nexport const legacyImages: Record<string, string> = ${JSON.stringify(sortedLegacy, null, 2)};\n`;
const legacyFile = 'src/worker/legacy-images.ts';
const current = await fs.readFile(legacyFile, 'utf8').catch(() => '');
if (current !== legacyTs) await fs.writeFile(legacyFile, legacyTs);

// resumo
async function dirSize(dir: string): Promise<number> {
  let total = 0;
  for (const d of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, d.name);
    total += d.isDirectory() ? await dirSize(p) : (await fs.stat(p)).size;
  }
  return total;
}
const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
console.log(`  css ${kb(cssBuf.length)} · js ${kb(jsBuf.length)} · fonte ${kb(font.length)}`);
console.log(`  ${pages.length} páginas · dist ${kb(await dirSize(DIST))}`);
console.log(`✔ pronto em ${((performance.now() - t0) / 1000).toFixed(1)}s`);
