/**
 * Pipeline de imagens: gera variantes responsivas (AVIF, WebP e JPG/PNG de fallback)
 * para cada arquivo em source/images, com hash de conteúdo no nome (cache imutável)
 * e um placeholder borrado (LQIP) em base64 para evitar "buracos" durante o carregamento.
 *
 * As variantes ficam em .cache/img e só são recodificadas quando o original muda.
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

export interface ImageEntry {
  name: string;
  width: number;
  height: number;
  hash: string;
  widths: number[];
  /** formato de fallback (jpg para fotos, png quando há transparência) */
  fallback: 'jpg' | 'png';
  /** data URI do placeholder borrado */
  lqip: string;
  /** cor média (para fundo enquanto carrega) */
  color: string;
}
export type ImageManifest = Record<string, ImageEntry>;

const SRC = 'source/images';
const CACHE = '.cache/img';
const STEPS = [320, 480, 640, 800, 1024, 1280, 1600, 1920];

/** larguras máximas por imagem (evita gerar 1920px de um logo) */
const MAX_WIDTH: Record<string, number> = {
  'logo-soberanocar': 640,
  'logo-soberanocar-light': 640,
};

export const variantFile = (e: ImageEntry, w: number, fmt: string) => `${e.name}.${e.hash}-${w}.${fmt}`;

async function exists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function processImages(outDir: string, log = true): Promise<ImageManifest> {
  await fs.mkdir(CACHE, { recursive: true });
  await fs.mkdir(outDir, { recursive: true });
  const files = (await fs.readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  // o JPG do logo foi substituído pelos PNG transparentes
  const skip = new Set(['logo-soberanocar.jpg', 'cropped-favicon.jpg']);
  const manifest: ImageManifest = {};
  let encoded = 0;

  await Promise.all(
    files
      .filter((f) => !skip.has(f))
      .map(async (file) => {
        const name = file.replace(/\.(jpe?g|png)$/i, '');
        const buf = await fs.readFile(path.join(SRC, file));
        const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
        const img = sharp(buf);
        const meta = await img.metadata();
        const width = meta.width ?? 0;
        const height = meta.height ?? 0;
        const hasAlpha = Boolean(meta.hasAlpha) && (await img.stats()).isOpaque === false;
        const fallback = hasAlpha ? 'png' : 'jpg';
        const cap = Math.min(width, MAX_WIDTH[name] ?? width);
        const widths = [...new Set([...STEPS.filter((s) => s < cap), cap])].sort((a, b) => a - b);

        const entry: ImageEntry = { name, width, height, hash, widths, fallback, lqip: '', color: '#ddd' };

        for (const w of widths) {
          for (const fmt of ['avif', 'webp', fallback] as const) {
            const target = path.join(CACHE, variantFile(entry, w, fmt));
            if (!(await exists(target))) {
              let pipe = sharp(buf).resize({ width: w, withoutEnlargement: true });
              if (fmt === 'avif') pipe = pipe.avif({ quality: 52, effort: 5 });
              else if (fmt === 'webp') pipe = pipe.webp({ quality: 74, effort: 5 });
              else if (fmt === 'png') pipe = pipe.png({ compressionLevel: 9, palette: true, quality: 90 });
              else pipe = pipe.jpeg({ quality: 78, mozjpeg: true, progressive: true });
              await pipe.toFile(target);
              encoded++;
            }
            await fs.copyFile(target, path.join(outDir, variantFile(entry, w, fmt)));
          }
        }

        const tiny = await sharp(buf).resize(20).blur(1.2).webp({ quality: 40 }).toBuffer();
        entry.lqip = `data:image/webp;base64,${tiny.toString('base64')}`;
        const { dominant } = await sharp(buf).stats();
        entry.color = `rgb(${dominant.r} ${dominant.g} ${dominant.b})`;
        manifest[name] = entry;
      }),
  );

  if (log) console.log(`  imagens: ${Object.keys(manifest).length} originais, ${encoded} variantes novas`);
  return manifest;
}

// Execução direta: npm run build:images
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const m = await processImages('dist/img');
  console.log(Object.keys(m).length, 'imagens processadas');
}
