# Soberano Car — site institucional

Site da Soberano Car (funilaria e pintura no Jardim Ipanema, São Paulo/SP), reconstruído a partir do WordPress antigo em **HTML, CSS e TypeScript**, gerado estaticamente e servido por **Cloudflare Workers** (Static Assets).

## Páginas

| URL | Conteúdo |
| --- | --- |
| `/` | Home: hero com antes/depois interativo, diferenciais, serviços, processo, antes/depois, leva e traz, estrutura (650 m²), depoimentos, FAQ e contato |
| `/servicos/` | Hub de serviços |
| `/servicos/funilaria/` | Funilaria |
| `/servicos/pintura-automotiva/` | Pintura e repintura |
| `/servicos/polimento/` | Polimento |
| `/servicos/recuperacao-de-pecas/` | Recuperação de para-choques e peças |
| `/antes-e-depois/` | Galeria com os 8 reparos, com filtro por tipo |
| `/politica-de-privacidade/` | LGPD e cookies |
| `404.html` | Página de erro (noindex) |

Arquivos gerados: `sitemap.xml` (com extensão de imagens), `robots.txt`, `llms.txt`, `llms-full.txt`, `manifest.webmanifest`, `_headers`, imagens Open Graph por página.

## Comandos

```bash
npm install
npm run build        # gera dist/
npm run dev          # build + servidor local do Worker (http://localhost:8787)
npm run typecheck    # TypeScript do site, scripts e Worker
npm run deploy       # build + wrangler deploy
```

Scripts pontuais (o resultado fica versionado em `source/`):

```bash
npx tsx scripts/brand.ts   # logo com fundo transparente, versão clara e ícones
npx tsx scripts/og.ts      # imagens de compartilhamento 1200×630 (usa o Chrome instalado)
```

## Estrutura

```text
source/            originais: fotos, fonte Archivo (subset), ícones, imagens OG
src/site/data.ts   ÚNICA fonte de conteúdo: NAP, serviços, FAQ, antes/depois, estrutura
src/site/pages/    templates das páginas (TypeScript → HTML)
src/site/schema.ts JSON-LD (AutoBodyShop, Service, FAQPage, BreadcrumbList, ImageGallery…)
src/site/seo-files.ts  sitemap, robots, llms.txt, manifest, _headers
src/styles/main.css    estilos (minificados e embutidos no <head> pelo build)
src/client/        TypeScript do navegador (comparador, menu, animações, formulário…)
src/worker/        Worker: redirects 301 das URLs antigas do WordPress, www → raiz, 404/410
scripts/           build, pipeline de imagens, marca e OG
```

Para mudar telefone, endereço, textos de serviço ou perguntas frequentes, edite só `src/site/data.ts`: páginas, JSON-LD, sitemap e `llms.txt` são atualizados juntos no próximo build.

## Desempenho

- Imagens em AVIF e WebP com fallback JPG/PNG, várias larguras (`srcset`), nomes com hash e cache imutável de 1 ano; placeholder borrado embutido enquanto carregam.
- Fonte Archivo variável auto-hospedada, recortada para português (90 KB → 46 KB) e pré-carregada.
- CSS embutido (sem requisição bloqueante), JS em módulo de ~10 KB.
- Pré-carregamento da imagem LCP e Speculation Rules (prefetch/prerender das páginas internas).
- Mapa do Google só carrega quando o visitante pede; GTM só carrega após interação ou ociosidade.
- Lighthouse local (mobile, com limitação de rede): Performance 95–97, Acessibilidade 100, Boas práticas 96, SEO 100, CLS 0.

## Rastreamento e LGPD

- Google Tag Manager `GTM-KD6492V` (o mesmo do site antigo) com **Consent Mode v2**: cookies de análise/anúncios ficam negados até o visitante clicar em "Aceitar".
- Eventos enviados ao `dataLayer`: `clique_whatsapp`, `clique_phone`, `clique_email`, `clique_directions`, `lead_formulario`, `filtro_galeria`, `mapa_carregado`, `consentimento_aceito`/`consentimento_recusado`.
- O formulário envia o lead para `POST /api/lead` (Worker), que repassa ao webhook do n8n (secret `LEAD_WEBHOOK_URL`) e grava na planilha do cliente; em seguida abre o WhatsApp. UTMs/gclid/fbclid ficam em `localStorage` (`p12_attr`, 90 dias). Honeypot: campo `website`.

## Deploy e domínio

O Worker se chama `soberanocar`. Hoje ele publica no subdomínio `*.workers.dev`.

Para colocar no domínio oficial (substitui o WordPress atual):

1. Confirme que a zona `soberanocar.com.br` está na mesma conta Cloudflare.
2. Descomente o bloco `routes` em `wrangler.jsonc` (domínio raiz e `www`) e rode `npm run deploy`.
3. No Search Console, envie `https://soberanocar.com.br/sitemap.xml`.
4. Se a zona usa o "robots.txt gerenciado" / bloqueio de bots de IA da Cloudflare, revise essas opções: elas podem sobrescrever o `robots.txt` do site.

URLs antigas (`/antes-e-depois`, `/2021/03/29/ola-mundo/`, `/category/…`, `/feed/`, imagens em `/wp-content/uploads/…`) redirecionam com 301 para os novos endereços.

---

Desenvolvido por [P12 Digital](https://p12digital.com.br/).
