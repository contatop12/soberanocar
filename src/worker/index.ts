/**
 * Worker da Soberano Car.
 *
 * Os arquivos estáticos (dist/) são servidos direto pela camada de assets da Cloudflare,
 * sem passar por aqui. Este código só roda quando nenhum arquivo corresponde à URL:
 *  - www.soberanocar.com.br → soberanocar.com.br (301)
 *  - endereços antigos do WordPress → páginas e imagens novas (301), para não perder SEO
 *  - rotas internas do WordPress → 410 (removidas de vez)
 *  - o resto → página 404 (status 404)
 */
import { legacyImages } from './legacy-images.ts';

interface Env {
  ASSETS: Fetcher;
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

/** caminhos antigos (sem barra final, minúsculos) → destino novo */
const LEGACY_PAGES: Record<string, string> = {
  '/antes-e-depois': '/antes-e-depois/',
  '/home': '/',
  '/inicio': '/',
  '/servicos': '/servicos/',
  '/funilaria': '/servicos/funilaria/',
  '/pintura': '/servicos/pintura-automotiva/',
  '/polimento': '/servicos/polimento/',
  '/recuperacao': '/servicos/recuperacao-de-pecas/',
  '/contato': '/#contato',
  '/faq': '/#duvidas',
  '/diferenciais': '/',
  '/quem-somos': '/',
  '/2021/03/29/ola-mundo': '/',
  '/category/sem-categoria': '/',
  '/feed': '/',
  '/comments/feed': '/',
  '/wp-sitemap.xml': '/sitemap.xml',
  '/sitemap_index.xml': '/sitemap.xml',
  '/privacy-policy': '/politica-de-privacidade/',
  '/politica-de-privacidade': '/politica-de-privacidade/',
};

const WP_INTERNALS = /^\/(wp-admin|wp-login\.php|xmlrpc\.php|wp-json|wp-includes|wp-content\/(plugins|themes|cache)|wp-cron\.php)/i;

function withHeaders(res: Response, extra: Record<string, string> = {}): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries({ ...SECURITY_HEADERS, ...extra })) out.headers.set(k, v);
  return out;
}

const redirect = (url: URL, to: string) =>
  withHeaders(Response.redirect(new URL(to, url.origin).toString(), 301), { 'Cache-Control': 'public, max-age=86400' });

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);

    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return withHeaders(Response.redirect(url.toString(), 301));
    }

    let decoded = url.pathname;
    try {
      decoded = decodeURIComponent(url.pathname);
    } catch {
      // URL malformada (ex.: %E0): segue com o caminho cru
    }
    const path = decoded.replace(/\/+$/, '').toLowerCase() || '/';

    // imagens antigas do WordPress (inclusive as miniaturas -300x300, -480x480 etc.)
    const up = /^\/wp-content\/uploads\/\d{4}\/\d{2}\/(.+?)(?:-\d+x\d+)?\.(?:jpe?g|png|webp)$/i.exec(path);
    if (up) {
      const target = legacyImages[up[1]!];
      if (target) return redirect(url, target);
    }

    const page = LEGACY_PAGES[path];
    if (page) return redirect(url, page);
    if (path.startsWith('/category/') || path.startsWith('/tag/') || path.startsWith('/author/') || /^\/\d{4}\/\d{2}/.test(path))
      return redirect(url, '/');

    if (WP_INTERNALS.test(path)) {
      return withHeaders(new Response('Este endereço não existe mais.', { status: 410 }), {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex',
      });
    }

    // Sem correspondência: a camada de assets devolve dist/404.html com status 404
    const res = await env.ASSETS.fetch(request);
    return withHeaders(res, res.status === 404 ? { 'X-Robots-Tag': 'noindex' } : {});
  },
} satisfies ExportedHandler<Env>;
