/**
 * Gera as imagens de compartilhamento (Open Graph, 1200×630) de cada página.
 * Usa o Chrome instalado para renderizar um HTML com a fonte e as fotos do site.
 * Rodar quando o conteúdo mudar: npx tsx scripts/og.ts  (resultado em source/og, versionado)
 *
 * Caminho do Chrome: variável CHROME_PATH ou o padrão do Windows.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { services, business } from '../src/site/data.ts';

const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'source/og';
const fileUrl = (p: string) => pathToFileURL(path.resolve(p)).href;

interface Card {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  /** segunda imagem: vira um antes/depois dividido */
  after?: string;
}

const cards: Card[] = [
  {
    slug: 'home',
    title: 'Funilaria e pintura em São Paulo',
    subtitle: `Há mais de ${business.experienceYears} anos no ramo, no Jardim Ipanema, Zona Oeste`,
    image: 'antes-kwid-frente',
    after: 'depois-kwid-frente',
  },
  { slug: 'servicos', title: 'Serviços de funilaria e pintura', subtitle: 'Funilaria, pintura, polimento e recuperação de peças', image: 'banner-soberano-car' },
  ...services.map((s) => ({ slug: s.slug, title: s.h1, subtitle: s.summary, image: s.image })),
  {
    slug: 'antes-e-depois',
    title: 'Antes e depois',
    subtitle: 'Oito reparos reais feitos na oficina',
    image: 'antes-onix-frente',
    after: 'depois-onix-frente',
  },
];

const template = (c: Card) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:A;src:url('${fileUrl('source/fonts/archivo-var.woff2')}') format('woff2');font-weight:400 800;font-stretch:100% 125%}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:A,sans-serif;background:#eef0f2;color:#1f2226;position:relative}
.photo{position:absolute;top:0;right:0;width:560px;height:630px;clip-path:polygon(22% 0,100% 0,100% 100%,0 100%);display:flex}
.photo img{width:100%;height:100%;object-fit:cover}
.photo.split img{width:50%}
.slab{position:absolute;right:0;bottom:0;width:300px;height:250px;background:#c92c19;clip-path:polygon(45% 0,100% 0,100% 100%,0 100%)}
.tape{position:absolute;top:40px;background:#e6d9a8;font-weight:700;font-stretch:110%;font-size:22px;padding:6px 18px;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.copy{position:absolute;left:72px;top:64px;bottom:64px;width:560px;display:flex;flex-direction:column}
.logo{width:230px}
h1{margin-top:auto;font-size:${c.title.length > 30 ? 62 : 74}px;line-height:.98;font-stretch:125%;font-weight:800;letter-spacing:-.025em}
p{margin-top:22px;font-size:26px;line-height:1.35;color:#33373c;max-width:520px}
.bar{margin-top:30px;display:flex;gap:14px;align-items:center;font-size:22px;font-weight:650}
.bar span{background:#c92c19;color:#fff;padding:8px 16px;border-radius:6px}
</style></head><body>
<div class="photo${c.after ? ' split' : ''}"><img src="${fileUrl(`source/images/${c.image}.${c.image.startsWith('banner') ? 'jpeg' : 'jpg'}`)}">${c.after ? `<img src="${fileUrl(`source/images/${c.after}.jpg`)}">` : ''}</div>
${c.after ? '<div class="tape" style="left:790px;rotate:-3deg">Antes</div><div class="tape" style="right:40px;rotate:2deg">Depois</div>' : ''}
<div class="slab"></div>
<div class="copy">
  <img class="logo" src="${fileUrl('source/images/logo-soberanocar.png')}">
  <h1>${c.title}</h1>
  <p>${c.subtitle}</p>
  <div class="bar"><span>${business.phones.whatsapp.display}</span> soberanocar.com.br</div>
</div>
</body></html>`;

await fs.mkdir(OUT, { recursive: true });
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'og-'));
for (const c of cards) {
  const htmlFile = path.join(tmp, `${c.slug}.html`);
  const png = path.join(tmp, `${c.slug}.png`);
  await fs.writeFile(htmlFile, template(c));
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--user-data-dir=${path.join(tmp, 'profile')}`,
      '--window-size=1200,630',
      '--virtual-time-budget=3000',
      `--screenshot=${png}`,
      pathToFileURL(htmlFile).href,
    ],
    { stdio: 'ignore' },
  );
  await sharp(png).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, `${c.slug}.jpg`));
  console.log('og', c.slug);
}
await fs.rm(tmp, { recursive: true, force: true });
