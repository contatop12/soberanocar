import { SITE_URL, business, nav, services, waLink, addressLine } from './data.ts';
import { html, raw, jsonScript, type Raw } from './html.ts';
import { icon, iconSprite } from './icons.ts';
import { picture } from './img.ts';

/** caminhos com hash gerados pelo build */
export const assets = { css: '', js: '', font: '', year: new Date().getFullYear(), builtAt: new Date().toISOString() };
/** CSS completo embutido no <head>: ~9 KB comprimido, elimina a requisição que bloqueava a renderização */
export const inline = { css: '' };

export interface PageOptions {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  ogImageAlt: string;
  schema: unknown;
  body: Raw;
  /** <link rel=preload> extras (imagem LCP) */
  preload?: Raw;
  /** id da seção do menu a marcar como atual */
  current?: string;
  noindex?: boolean;
  /** inclui o <dialog> do lightbox */
  lightbox?: boolean;
}

const speculation = {
  prerender: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }],
  prefetch: [{ where: { href_matches: '/*' }, eagerness: 'conservative' }],
};

/** Consent Mode v2: liberado desde a primeira visita; só fica negado para quem já escolheu "Não quero". */
const consentBoot = `document.documentElement.classList.add('js');setTimeout(function(){if(!window.__sc)document.documentElement.classList.remove('js')},4000);window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var scv=null;try{scv=localStorage.getItem('sc-consent')}catch(e){}if(!scv){var scm=document.cookie.match(/(?:^|; )sc-consent=([^;]*)/);if(scm)scv=scm[1]}var scp=(scv||'').split('|');var scd=scp[0]==='denied'&&!(scp[1]&&+scp[1]<Date.now())?'denied':'granted';window.__scDenied=scd==='denied';gtag('consent','default',{ad_storage:scd,ad_user_data:scd,ad_personalization:scd,analytics_storage:scd})`;

function head(o: PageOptions): Raw {
  const url = `${SITE_URL}${o.path}`;
  return html`<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${o.title}</title>
<meta name="description" content="${o.description}">
${o.noindex ? '' : html`<link rel="canonical" href="${url}">`}
<meta name="robots" content="${o.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}">
<meta name="theme-color" content="#1F2226">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
<link rel="preload" href="${assets.font}" as="font" type="font/woff2" crossorigin>
${o.preload ?? ''}
<style>${raw(inline.css)}</style>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Resumo do site para modelos de linguagem">
<link rel="dns-prefetch" href="https://www.googletagmanager.com">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${business.name}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.description}">
<meta property="og:image" content="${o.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${o.ogImageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${o.title}">
<meta name="twitter:description" content="${o.description}">
<meta name="twitter:image" content="${o.ogImage}">
<meta name="geo.region" content="BR-SP">
<meta name="geo.placename" content="São Paulo">
<meta name="geo.position" content="${business.geo.lat};${business.geo.lng}">
<meta name="ICBM" content="${business.geo.lat}, ${business.geo.lng}">
<script type="application/ld+json">${jsonScript(o.schema)}</script>
<script type="speculationrules">${jsonScript(speculation)}</script>
<script>${raw(consentBoot)}</script>
<script type="module" src="${assets.js}"></script>
</head>`;
}

const logo = (variant: 'dark' | 'light', priority = false) =>
  picture(variant === 'dark' ? 'logo-soberanocar' : 'logo-soberanocar-light', {
    alt: 'Soberano Car',
    sizes: '(min-width: 64em) 190px, 150px',
    maxWidth: 480,
    lqip: false,
    priority,
  });

function header(current?: string, path = ''): Raw {
  const wa = waLink();
  return html`<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<div class="progress" aria-hidden="true"></div>
<div class="topbar">
  <div class="wrap topbar__in">
    <a class="topbar__item" href="${business.maps.directions}" target="_blank" rel="noopener">${icon('pin')}${business.address.street} – ${business.address.district}, São Paulo</a>
    <a class="topbar__item" href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}${business.phones.landline.display}</a>
    <a class="topbar__item" href="${wa}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}${business.phones.whatsapp.display}</a>
    <span class="topbar__social">
      <a href="${business.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram da Soberano Car">${icon('instagram')}</a>
      <a href="${business.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook da Soberano Car">${icon('facebook')}</a>
    </span>
  </div>
</div>
<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="brand" href="/" aria-label="Soberano Car, página inicial">${logo('dark', true)}</a>
    <nav class="nav" id="menu" aria-label="Principal" data-menu>
      <ul class="nav__list">
        ${nav.map((n) => {
          const link = html`<a class="nav__link" href="${n.href}" data-nav="${n.id}"${current === n.id ? raw(' aria-current="page"') : ''}>${n.label}</a>`;
          if (n.id !== 'servicos') return html`<li>${link}</li>`;
          // submenu: no desktop abre por hover ou pelo botão; no celular fica sempre aberto
          return html`<li class="nav__item--sub" data-sub>
            ${link}<button class="nav__more" type="button" aria-expanded="false" aria-controls="menu-servicos" data-sub-toggle><span class="sr">Mostrar serviços</span>${icon('chevron')}</button>
            <ul class="nav__sub" id="menu-servicos">
              ${services.map((s) => {
                const href = `/servicos/${s.slug}/`;
                return html`<li><a class="nav__sublink" href="${href}"${path === href ? raw(' aria-current="page"') : ''}>${s.name}${icon('arrow')}</a></li>`;
              })}
            </ul>
          </li>`;
        })}
      </ul>
      <div class="nav__extra">
        <a class="btn btn--red" href="${wa}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Pedir orçamento</a>
        <a class="btn btn--line" href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}${business.phones.landline.display}</a>
      </div>
    </nav>
    <a class="btn btn--red hdr__cta" href="${wa}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Pedir orçamento</a>
    <button class="hdr__toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle>
      <span class="sr">Abrir menu</span>${icon('menu', 'i i--open')}${icon('close', 'i i--close')}
    </button>
  </div>
</header>`;
}

function footer(): Raw {
  const a = business.address;
  return html`<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <a class="brand brand--light" href="/" aria-label="Soberano Car, página inicial">${logo('light')}</a>
      <p>Funilaria e pintura no Jardim Ipanema, Zona Oeste de São Paulo, há mais de ${business.experienceYears} anos no ramo automotivo.</p>
      <div class="ftr__social">
        <a href="${business.social.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a>
        <a href="${business.social.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
        <a href="${business.maps.place}" target="_blank" rel="noopener" aria-label="Soberano Car no Google Maps">${icon('google')}</a>
      </div>
    </div>
    <div>
      <h2 class="ftr__h">Contato</h2>
      <address class="ftr__list">
        <a href="${business.maps.directions}" target="_blank" rel="noopener">${icon('pin')}<span>${a.streetFull}<br>${a.district}, ${a.city} – ${a.state}<br>CEP ${a.postalCode}</span></a>
        <a href="${waLink()}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}<span>${business.phones.whatsapp.display}</span></a>
        <a href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}<span>${business.phones.landline.display}</span></a>
        <a href="tel:${business.phones.landline2.e164}" data-track="phone">${icon('phone')}<span>${business.phones.landline2.display}</span></a>
        <a href="mailto:${business.email}" data-track="email">${icon('mail')}<span>${business.email}</span></a>
      </address>
    </div>
    <div>
      <h2 class="ftr__h">Serviços</h2>
      <ul class="ftr__links">
        ${services.map((s) => html`<li><a href="/servicos/${s.slug}/">${s.h1.replace(' em São Paulo', '')}</a></li>`)}
      </ul>
    </div>
    <div>
      <h2 class="ftr__h">Navegue</h2>
      <ul class="ftr__links">
        <li><a href="/">Início</a></li>
        <li><a href="/antes-e-depois/">Antes e depois</a></li>
        <li><a href="/#estrutura">Nossa estrutura</a></li>
        <li><a href="/#duvidas">Perguntas frequentes</a></li>
        <li><a href="/#contato">Contato</a></li>
        <li><a href="/politica-de-privacidade/">Política de privacidade</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap ftr__base">
    <p>© ${assets.year} ${business.name}. CNPJ ${business.cnpj}. Todos os direitos reservados.</p>
    <p class="ftr__dev"><a href="https://p12digital.com.br/" target="_blank" rel="noopener">Desenvolvido por P12 Digital</a></p>
  </div>
</footer>`;
}

function dock(): Raw {
  return html`<nav class="dock" aria-label="Contato rápido">
  <a class="dock__wa" href="${waLink()}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}<span>WhatsApp</span></a>
  <a href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}<span>Ligar</span></a>
  <a href="${business.maps.directions}" target="_blank" rel="noopener" data-track="directions">${icon('route')}<span>Como chegar</span></a>
</nav>
<a class="fab" href="${waLink()}" target="_blank" rel="noopener" data-track="whatsapp" aria-label="Conversar com a Soberano Car no WhatsApp">${icon('whatsapp')}</a>
<div class="consent" role="region" aria-label="Aviso de cookies" data-consent hidden>
  <p>Usamos cookies para melhorar sua experiência e medir o desempenho do site. <a href="/politica-de-privacidade/">Privacidade</a></p>
  <div class="consent__actions">
    <button class="btn btn--red btn--sm" type="button" data-consent-accept>Entendi</button>
    <button class="consent__no" type="button" data-consent-reject>Não quero</button>
  </div>
</div>`;
}

const lightbox = () => html`<dialog class="lb" data-lightbox aria-label="Galeria de fotos">
  <figure class="lb__fig"><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
  <button class="lb__btn lb__prev" type="button" data-lb-prev aria-label="Foto anterior">${icon('arrowLeft')}</button>
  <button class="lb__btn lb__next" type="button" data-lb-next aria-label="Próxima foto">${icon('arrow')}</button>
  <button class="lb__btn lb__close" type="button" data-lb-close aria-label="Fechar galeria">${icon('close')}</button>
</dialog>`;

export function page(o: PageOptions): string {
  const doc = html`<!doctype html>
<html lang="pt-BR">
${head(o)}
<body>
${iconSprite()}
${header(o.current, o.path)}
<main id="conteudo" tabindex="-1">
${o.body}
</main>
${footer()}
${dock()}
${o.lightbox ? lightbox() : ''}
</body>
</html>`;
  return minify(doc.value);
}

/** Minificação conservadora: remove indentação e quebras entre tags (não mexe em <pre>/<textarea>). */
function minify(s: string): string {
  return s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n')
    .replace(/>\n</g, '><');
}

export { addressLine };
