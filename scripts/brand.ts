/**
 * Prepara os arquivos de marca a partir dos originais do site antigo.
 * Rodar uma vez (npx tsx scripts/brand.ts); o resultado fica versionado em source/.
 *
 * - logo-soberanocar.png        → logo com fundo transparente (para fundos claros)
 * - logo-soberanocar-light.png  → mesma arte com o lettering em branco (para fundos escuros)
 * - source/icons/*              → ícones PNG (180/192/512) e favicon.ico
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = 'source/images';
const ICONS = 'source/icons';

async function transparentLogo(): Promise<void> {
  const { data, info } = await sharp(path.join(SRC, 'logo-soberanocar.jpg'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x: number, y: number) => (y * w + x) * 4;
  const lum = (i: number) => (data[i]! + data[i + 1]! + data[i + 2]!) / 3;

  // 1) Flood fill a partir das bordas: só o branco conectado ao fundo vira transparente.
  const bg = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop()!;
    if (bg[p]) continue;
    if (lum(p * 4) < 228) continue;
    bg[p] = 1;
    const x = p % w;
    const y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }

  // 1b) Miolos fechados das letras (a, e, b, o, R…): componentes brancos pequenos e isolados
  //     também são fundo. As rodas têm reflexos claros, mas em regiões bem menores.
  const seen = new Uint8Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (bg[start] || seen[start] || lum(start * 4) < 236) continue;
    const comp: number[] = [];
    const st = [start];
    seen[start] = 1;
    while (st.length) {
      const p = st.pop()!;
      comp.push(p);
      const x = p % w;
      const y = (p / w) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) {
        if (q < 0 || seen[q] || bg[q] || lum(q * 4) < 228) continue;
        seen[q] = 1;
        st.push(q);
      }
    }
    if (comp.length >= 60 && comp.length <= 4000) for (const p of comp) bg[p] = 1;
  }

  // 2) Distância até o fundo (para suavizar o antialiasing só na borda).
  const near = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (bg[p]) continue;
      for (let dy = -2; dy <= 2 && !near[p]; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h && bg[ny * w + nx]) {
            near[p] = 1;
            break;
          }
        }
    }

  // Rodas (as letras "o" do logotipo): ficam intactas nas duas versões.
  const WHEELS = [
    { x: 174, y: 161 },
    { x: 531, y: 162 },
  ];
  const wheelDist = (p: number) => {
    const x = p % w;
    const y = (p / w) | 0;
    return Math.min(...WHEELS.map((c) => Math.hypot(x - c.x, y - c.y)));
  };

  const dark = Buffer.from(data);
  const light = Buffer.from(data);
  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    const wd = wheelDist(p);
    if (wd <= 41) {
      // miolo da roda: pixel original, opaco
      dark[i + 3] = 255;
      light[i + 3] = 255;
      continue;
    }
    if (bg[p]) {
      dark[i + 3] = 0;
      light[i + 3] = 0;
      continue;
    }
    let a = 255;
    if (near[p]) {
      // pixel de borda: alfa proporcional à distância do branco, cor "despremultiplicada"
      const m = Math.min(data[i]!, data[i + 1]!, data[i + 2]!);
      a = Math.max(0, Math.min(255, 255 - m)) * 1.08;
      a = Math.min(255, a);
      if (a < 8) a = 0;
      for (let c = 0; c < 3; c++) {
        const v = a > 0 ? (data[i + c]! - (255 - a)) / (a / 255) : 0;
        dark[i + c] = Math.max(0, Math.min(255, v));
      }
    }
    dark[i + 3] = a;
    // Versão para fundo escuro: lettering preto → branco; cinza da silhueta e rodas preservados.
    const L = lum(i);
    for (let c = 0; c < 3; c++) light[i + c] = dark[i + c]!;
    light[i + 3] = a;
    const isInk = L < 70 || (near[p] && Math.max(data[i]!, data[i + 1]!, data[i + 2]!) - Math.min(data[i]!, data[i + 1]!, data[i + 2]!) < 18 && dark[i]! < 90);
    if (isInk && wd > 46) {
      light[i] = 255;
      light[i + 1] = 255;
      light[i + 2] = 255;
    }
  }

  // Corta a margem vazia e grava
  for (const [buf, name] of [
    [dark, 'logo-soberanocar.png'],
    [light, 'logo-soberanocar-light.png'],
  ] as const) {
    await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
      .trim({ threshold: 1 })
      .png({ compressionLevel: 9 })
      .toFile(path.join(SRC, name));
  }
}

/** Grava um .ico com imagens PNG embutidas (suportado por todos os navegadores atuais). */
async function writeIco(pngs: Buffer[], sizes: number[], out: string): Promise<void> {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach((png, i) => {
    const s = sizes[i]!;
    dir.writeUInt8(s >= 256 ? 0 : s, i * 16);
    dir.writeUInt8(s >= 256 ? 0 : s, i * 16 + 1);
    dir.writeUInt8(0, i * 16 + 2);
    dir.writeUInt8(0, i * 16 + 3);
    dir.writeUInt16LE(1, i * 16 + 4);
    dir.writeUInt16LE(32, i * 16 + 6);
    dir.writeUInt32LE(png.length, i * 16 + 8);
    dir.writeUInt32LE(offset, i * 16 + 12);
    offset += png.length;
  });
  await fs.writeFile(out, Buffer.concat([header, dir, ...pngs]));
}

async function icons(): Promise<void> {
  await fs.mkdir(ICONS, { recursive: true });
  const svg = await fs.readFile(path.join(ICONS, 'favicon.svg'));
  const render = (size: number, pad = 0) =>
    sharp(svg, { density: 384 })
      .resize(size - pad * 2, size - pad * 2)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#1F2226' })
      .png({ compressionLevel: 9 })
      .toBuffer();
  await fs.writeFile(path.join(ICONS, 'apple-touch-icon.png'), await render(180, 18));
  await fs.writeFile(path.join(ICONS, 'icon-192.png'), await render(192));
  await fs.writeFile(path.join(ICONS, 'icon-512.png'), await render(512));
  await fs.writeFile(path.join(ICONS, 'icon-maskable-512.png'), await render(512, 64));
  const s16 = await render(16);
  const s32 = await render(32);
  const s48 = await render(48);
  await writeIco([s16, s32, s48], [16, 32, 48], path.join(ICONS, 'favicon.ico'));
}

await transparentLogo();
await icons();
console.log('brand assets ok');
