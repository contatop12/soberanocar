import {
  SITE_URL,
  business,
  services,
  repairs,
  halls,
  homeFaqs,
  processSteps,
  strengths,
  testimonials,
  addressLine,
  waLink,
} from './data.ts';
import { imageUrl } from './img.ts';
import { esc } from './html.ts';

export interface SitemapPage {
  path: string;
  priority: number;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  images: { name: string; caption: string }[];
}

export function sitemapPages(): SitemapPage[] {
  return [
    {
      path: '/',
      priority: 1,
      changefreq: 'monthly',
      images: [
        { name: 'depois-kwid-frente', caption: 'Renault Kwid depois do reparo frontal na Soberano Car' },
        ...halls.flatMap((h) => h.photos.map((p) => ({ name: p.image, caption: `${p.caption} da Soberano Car` }))),
      ],
    },
    { path: '/servicos/', priority: 0.9, changefreq: 'monthly', images: services.map((s) => ({ name: s.image, caption: s.imageAlt })) },
    ...services.map((s) => ({
      path: `/servicos/${s.slug}/`,
      priority: 0.9,
      changefreq: 'monthly' as const,
      images: [{ name: s.image, caption: s.imageAlt }],
    })),
    {
      path: '/antes-e-depois/',
      priority: 0.8,
      changefreq: 'monthly',
      images: repairs.flatMap((r) => [
        { name: r.before, caption: `${r.title} antes do reparo` },
        { name: r.after, caption: `${r.title} depois do reparo na Soberano Car` },
      ]),
    },
    { path: '/politica-de-privacidade/', priority: 0.2, changefreq: 'yearly', images: [] },
  ];
}

export function sitemapXml(lastmod: string): string {
  const urls = sitemapPages()
    .map(
      (p) => `  <url>
    <loc>${SITE_URL}${p.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority.toFixed(1)}</priority>${p.images
      .map(
        (i) => `
    <image:image>
      <image:loc>${imageUrl(i.name)}</image:loc>
      <image:caption>${esc(i.caption)}</image:caption>
    </image:image>`,
      )
      .join('')}
  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

export function robotsTxt(): string {
  const aiBots = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Applebot-Extended',
    'Amazonbot',
    'meta-externalagent',
    'CCBot',
  ];
  return `# Soberano Car — funilaria e pintura em São Paulo
# Todo o conteúdo público pode ser lido por buscadores e assistentes de IA.

User-agent: *
Allow: /
Disallow: /cdn-cgi/

# Assistentes e buscadores de IA: acesso liberado ao conteúdo público
${aiBots.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
Disallow: /cdn-cgi/

Sitemap: ${SITE_URL}/sitemap.xml

# Resumo do site para modelos de linguagem: ${SITE_URL}/llms.txt
`;
}

const a = business.address;

export function llmsTxt(): string {
  return `# Soberano Car

> Oficina de funilaria e pintura automotiva em São Paulo (SP), no Jardim Ipanema, Zona Oeste (região do Jaraguá). Mais de ${business.experienceYears} anos de experiência no ramo automotivo. Faz funilaria, pintura e repintura, polimento e recuperação de para-choques e peças; atende particulares, seguradoras e locadoras; oferece leva e traz.

Fatos principais:

- Razão social: ${business.legalName} — CNPJ ${business.cnpj}
- Endereço: ${addressLine}
- Estrutura: ${business.areaTotal} m² em três salões vizinhos na Av. Alexios Jafet (nº 317 principal, nº 346 segundo salão, nº 269 terceiro salão)
- Cabine de pintura Usitalia no salão principal e cabine auxiliar no segundo salão
- WhatsApp: ${business.phones.whatsapp.display} (${waLink().split('?')[0]})
- Telefones: ${business.phones.landline.display} e ${business.phones.landline2.display}
- E-mail: ${business.email}
- Orçamento: estimativa por fotos via WhatsApp ou e-mail; orçamento final após avaliação presencial
- Instagram: ${business.social.instagram}
- Google Maps: ${business.maps.place}

## Páginas principais

- [Início](${SITE_URL}/): visão geral da oficina, serviços, processo, estrutura, depoimentos, perguntas frequentes e contato
- [Serviços](${SITE_URL}/servicos/): lista dos serviços de funilaria e pintura
${services.map((s) => `- [${s.h1}](${SITE_URL}/servicos/${s.slug}/): ${s.summary}`).join('\n')}
- [Antes e depois](${SITE_URL}/antes-e-depois/): galeria com ${repairs.length} reparos reais (colisões frontais, laterais, tampa traseira, longarina e pintura completa)

## Opcional

- [Conteúdo completo em texto](${SITE_URL}/llms-full.txt): todas as informações do site em um único arquivo
- [Política de privacidade](${SITE_URL}/politica-de-privacidade/)
- [Mapa do site](${SITE_URL}/sitemap.xml)
`;
}

export function llmsFullTxt(): string {
  const faq = (q: string, ans: string) => `### ${q}\n\n${ans}\n`;
  return `# Soberano Car — conteúdo completo

Fonte: ${SITE_URL}/ (texto gerado a partir do conteúdo publicado no site)

## Sobre a empresa

${business.description}

- Nome: ${business.name} (${business.legalName}), CNPJ ${business.cnpj}
- Lema: "${business.slogan}"
- Endereço: ${addressLine}
- Coordenadas: ${business.geo.lat}, ${business.geo.lng}
- WhatsApp: ${business.phones.whatsapp.display}
- Telefones: ${business.phones.landline.display} / ${business.phones.landline2.display}
- E-mail: ${business.email} (alternativo: ${business.emailAlt})
- Instagram: ${business.social.instagram}
- Facebook: ${business.social.facebook}
- Atende: clientes particulares, seguradoras e locadoras de veículos
- Leva e traz: sim, combinado pelo WhatsApp

## Diferenciais

${strengths.map((s) => `- **${s.title}:** ${s.text}`).join('\n')}

## Como funciona o atendimento

${processSteps.map((s, i) => `${i + 1}. **${s.title}:** ${s.text}`).join('\n')}

## Estrutura (${business.areaTotal} m²)

${halls
  .map(
    (h) =>
      `- **${h.name} (nº ${h.number}, ${h.area} m²${h.areaNote ? `, ${h.areaNote}` : ''}):** ${h.text}`,
  )
  .join('\n')}

## Serviços

${services
  .map(
    (s) => `### ${s.h1}

Página: ${SITE_URL}/servicos/${s.slug}/

**${s.capsuleQuestion}** ${s.capsule}

${s.when.title}:
${s.when.items.map((i) => `- ${i}`).join('\n')}

${s.howTitle}:
${s.how.map((h, i) => `${i + 1}. **${h.title}:** ${h.text}`).join('\n')}

${s.extra.title}:

${s.extra.paragraphs.join('\n\n')}

Perguntas frequentes sobre ${s.name.toLowerCase()}:

${s.faqs.map((f) => `- **${f.q}** ${f.a}`).join('\n')}
`,
  )
  .join('\n')}
## Antes e depois

Galeria: ${SITE_URL}/antes-e-depois/

${repairs.map((r) => `- **${r.title}:** ${r.detail}`).join('\n')}

## Depoimentos de clientes (Google)

${testimonials.map((t) => `- "${t.text}" — ${t.name}`).join('\n')}

## Perguntas frequentes

${homeFaqs.map((f) => faq(f.q, f.a)).join('\n')}`;
}

export function webManifest(): string {
  return JSON.stringify(
    {
      name: 'Soberano Car — Funilaria e Pintura',
      short_name: 'Soberano Car',
      description: business.description,
      lang: 'pt-BR',
      start_url: '/',
      scope: '/',
      display: 'browser',
      background_color: '#eef0f2',
      theme_color: '#1f2226',
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  );
}

export function headersFile(): string {
  return `# Cabeçalhos dos arquivos estáticos (Cloudflare Workers Static Assets)
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' https://wa.me; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/img/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
  Access-Control-Allow-Origin: *

/og/*
  Cache-Control: public, max-age=604800

/*.ico
  Cache-Control: public, max-age=604800

/*.png
  Cache-Control: public, max-age=604800

/favicon.svg
  Cache-Control: public, max-age=604800

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600

/robots.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600

/sitemap.xml
  Cache-Control: public, max-age=3600

/404.html
  X-Robots-Tag: noindex
`;
}
