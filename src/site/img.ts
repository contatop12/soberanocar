import type { ImageEntry, ImageManifest } from '../../scripts/images.ts';
import { html, type Raw } from './html.ts';
import { SITE_URL } from './data.ts';

let manifest: ImageManifest = {};
export const setManifest = (m: ImageManifest): void => {
  manifest = m;
};

export function entry(name: string): ImageEntry {
  const e = manifest[name];
  if (!e) throw new Error(`imagem "${name}" não encontrada em source/images`);
  return e;
}

const file = (e: ImageEntry, w: number, fmt: string) => `/img/${e.name}.${e.hash}-${w}.${fmt}`;
const srcset = (e: ImageEntry, fmt: string, max?: number) =>
  e.widths
    .filter((w) => !max || w <= max)
    .map((w) => `${file(e, w, fmt)} ${w}w`)
    .join(', ');

/** URL absoluta da maior versão (para Open Graph e JSON-LD) */
export function imageUrl(name: string, maxWidth = 1600): string {
  const e = entry(name);
  const w = [...e.widths].reverse().find((x) => x <= maxWidth) ?? e.widths[0]!;
  return `${SITE_URL}${file(e, w, e.fallback)}`;
}

export interface PictureOptions {
  alt: string;
  /** atributo sizes; obrigatório para o navegador escolher a largura certa */
  sizes: string;
  className?: string;
  /** imagem acima da dobra (LCP): sem lazy-load e com fetchpriority alta */
  priority?: boolean;
  /** limita a maior largura oferecida */
  maxWidth?: number;
  /** placeholder borrado enquanto carrega (padrão: sim para fotos) */
  lqip?: boolean;
  attrs?: Raw;
}

export function picture(name: string, o: PictureOptions): Raw {
  const e = entry(name);
  const fallbackW = [...e.widths].reverse().find((w) => w <= (o.maxWidth ?? 1024)) ?? e.widths[0]!;
  const useLqip = o.lqip ?? e.fallback === 'jpg';
  const style = useLqip ? `background-image:url(${e.lqip})` : '';
  return html`<picture${o.className ? html` class="${o.className}"` : ''}>
<source type="image/avif" srcset="${srcset(e, 'avif', o.maxWidth)}" sizes="${o.sizes}">
<source type="image/webp" srcset="${srcset(e, 'webp', o.maxWidth)}" sizes="${o.sizes}">
<img src="${file(e, fallbackW, e.fallback)}" srcset="${srcset(e, e.fallback, o.maxWidth)}" sizes="${o.sizes}" width="${e.width}" height="${e.height}" alt="${o.alt}"${o.priority ? html` fetchpriority="high"` : html` loading="lazy"`} decoding="async"${style ? html` style="${style}"` : ''}${o.attrs ?? ''}>
</picture>`;
}

/** <link rel=preload> para a imagem LCP (usa o AVIF, que todo navegador atual suporta) */
export function preloadImage(name: string, sizes: string, maxWidth?: number): Raw {
  const e = entry(name);
  return html`<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(e, 'avif', maxWidth)}" imagesizes="${sizes}" fetchpriority="high">`;
}
