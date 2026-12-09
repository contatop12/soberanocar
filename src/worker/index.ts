/**
 * Worker da Soberano Car.
 *
 * Os arquivos estáticos (dist/) são servidos direto pela camada de assets da Cloudflare,
 * sem passar por aqui. Este código só roda quando nenhum arquivo corresponde à URL:
 *  - www.soberanocar.com.br → soberanocar.com.br (301)
 *  - endereços antigos do WordPress → páginas e imagens novas (301), para não perder SEO
 *  - rotas internas do WordPress → 410 (removidas de vez)
 *  - POST /api/lead → repassa o lead do formulário ao webhook (planilha do cliente)
 *  - o resto → página 404 (status 404)
 */
import { telefoneBrasileiro, temLink } from './antispam.ts';
import { legacyImages } from './legacy-images.ts';

interface Env {
  ASSETS: Fetcher;
  /** webhook do n8n que grava o lead na planilha (secret) */
  LEAD_WEBHOOK_URL?: string;
}

const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'gbraid', 'wbraid'];
/** campos do formulário → nome da coluna na planilha */
const CAMPOS: Record<string, string> = { modelo: 'Modelo do carro', servico: 'Serviço', mensagem: 'Mensagem' };

const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function json(body: unknown, status: number): Response {
  return withHeaders(new Response(JSON.stringify(body), { status }), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
}

async function handleLead(request: Request, env: Env, ctx: ExecutionContext, url: URL): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  const origin = request.headers.get('Origin');
  if (origin) {
    let host = '';
    try {
      host = new URL(origin).host;
    } catch {
      /* Origin: null ou inválido */
    }
    if (host !== url.host) return json({ ok: false, error: 'origin' }, 403);
  }
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json'))
    return json({ ok: false, error: 'content-type' }, 415);
  const raw = await request.text();
  if (raw.length > 10_240) return json({ ok: false, error: 'too-large' }, 413);
  let b: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('shape');
    b = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'json' }, 400);
  }
  if (str(b.website, 200)) return json({ ok: true }, 200); // honeypot: descarta sem avisar

  const nome = str(b.nome, 120);
  const telefone = str(b.telefone, 40);
  if (nome.length < 2 || !telefoneBrasileiro(telefone)) return json({ ok: false, error: 'invalid' }, 422);

  const campos: Record<string, string> = {};
  for (const [k, col] of Object.entries(CAMPOS)) {
    const v = str(b[k], 2000);
    if (v) campos[col] = v;
  }
  // Link nos textos que o visitante digita é spam. Mesmo "ok" do campo invisível; não vai ao webhook.
  // (página, landing, referrer, utm e e-mail ficam de fora: podem ter URL de verdade.)
  if (temLink([nome, ...Object.values(campos)].join(' '))) {
    console.warn(`lead: descartado, link no texto (${request.cf?.country ?? '?'})`);
    return json({ ok: true }, 200);
  }
  const utm: Record<string, string> = {};
  const rawUtm = b.utm && typeof b.utm === 'object' ? (b.utm as Record<string, unknown>) : {};
  for (const k of ATTR_KEYS) {
    const v = str(rawUtm[k], 200);
    if (v) utm[k] = v;
  }

  if (!env.LEAD_WEBHOOK_URL) {
    console.log('lead: LEAD_WEBHOOK_URL ausente, lead não encaminhado');
    return json({ ok: true }, 200);
  }
  const payload = JSON.stringify({
    site: 'soberanocar',
    formulario: 'orcamento',
    nome,
    telefone,
    email: '',
    campos,
    pagina: str(b.pagina, 300),
    landing: str(b.landing, 300),
    referrer: str(b.referrer, 300),
    utm,
    recebido_em: new Date().toISOString(),
  });
  ctx.waitUntil(
    fetch(env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload })
      .then((r) => {
        if (!r.ok) console.error('lead: webhook respondeu', r.status);
      })
      .catch((e) => console.error('lead: falha ao chamar o webhook', e instanceof Error ? e.name : 'erro')),
  );
  return json({ ok: true }, 200);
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
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/lead') return handleLead(request, env, ctx, url);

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
