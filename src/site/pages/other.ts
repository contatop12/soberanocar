import { business, services, repairs, repairTags, waLink, SITE_URL, type RepairTag } from '../data.ts';
import { html } from '../html.ts';
import { icon } from '../icons.ts';
import { picture, preloadImage, imageUrl } from '../img.ts';
import { compare, breadcrumbs, ctaBand } from '../components.ts';
import { page, assets } from '../layout.ts';
import { businessSchema, websiteSchema, webPageSchema, gallerySchema, graph, type Crumb } from '../schema.ts';

/* ------------------------------------------------------------------ */
/* /antes-e-depois/                                                   */
/* ------------------------------------------------------------------ */
export function renderGallery(): string {
  const path = '/antes-e-depois/';
  const title = 'Antes e Depois: Funilaria e Pintura | Soberano Car';
  const description =
    'Veja 8 reparos reais da Soberano Car: colisões frontais, laterais, tampa traseira, longarina e pintura completa. Arraste para comparar o antes e o depois.';
  const crumbs: Crumb[] = [
    { name: 'Início', path: '/' },
    { name: 'Antes e depois', path },
  ];
  const sizes = '(min-width: 64em) 560px, (min-width: 40em) 46vw, 92vw';
  const usedTags = [...new Set(repairs.flatMap((r) => r.tags))] as RepairTag[];

  const body = html`
<section class="phead" aria-labelledby="page-title">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <h1 id="page-title" class="phead__title">Antes e depois</h1>
    <p class="phead__lead">Oito reparos feitos na Soberano Car, fotografados antes e depois. Arraste a barra sobre cada foto (ou use as setas do teclado) para comparar.</p>
    <div class="chips" role="group" aria-label="Filtrar por tipo de reparo" data-filter>
      <button type="button" class="chip" aria-pressed="true" data-filter-tag="">Todos <span>${repairs.length}</span></button>
      ${usedTags.map(
        (t) =>
          html`<button type="button" class="chip" aria-pressed="false" data-filter-tag="${t}">${repairTags[t]} <span>${repairs.filter((r) => r.tags.includes(t)).length}</span></button>`,
      )}
    </div>
  </div>
</section>

<section class="gallery" aria-label="Reparos">
  <div class="wrap gallery__grid" data-filter-grid>
    ${repairs.map((r, i) => compare(r, { sizes, priority: i < 2, headingLevel: 'h2' }))}
  </div>
  <p class="wrap gallery__empty" data-filter-empty hidden>Nenhum reparo com esse filtro.</p>
</section>

${ctaBand({ title: 'Seu carro pode ser o próximo', text: 'Mande fotos do dano pelo WhatsApp e receba uma estimativa. Atendemos particulares, seguradoras e locadoras.' })}`;

  return page({
    path,
    title,
    description,
    ogImage: `${SITE_URL}/og/antes-e-depois.jpg`,
    ogImageAlt: 'Antes e depois de reparos de funilaria e pintura da Soberano Car',
    preload: html`${preloadImage(repairs[0]!.after, sizes)}${preloadImage(repairs[0]!.before, sizes)}`,
    current: 'antes-e-depois',
    schema: graph(
      businessSchema(),
      websiteSchema(),
      webPageSchema({ path, title, description, image: imageUrl(repairs[0]!.after), type: 'CollectionPage', dateModified: assets.builtAt, crumbs }),
      gallerySchema(repairs, path),
    ),
    body,
  });
}

/* ------------------------------------------------------------------ */
/* /servicos/                                                         */
/* ------------------------------------------------------------------ */
export function renderServices(): string {
  const path = '/servicos/';
  const title = 'Serviços de Funilaria e Pintura em São Paulo | Soberano Car';
  const description =
    'Funilaria, pintura automotiva, polimento e recuperação de para-choques no Jardim Ipanema, São Paulo. Atendemos seguradoras e locadoras, com leva e traz.';
  const crumbs: Crumb[] = [
    { name: 'Início', path: '/' },
    { name: 'Serviços', path },
  ];

  const body = html`
<section class="phead" aria-labelledby="page-title">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <h1 id="page-title" class="phead__title">Serviços de funilaria e pintura</h1>
    <p class="phead__lead">Tudo é feito na mesma estrutura de ${business.areaTotal} m² no Jardim Ipanema: do reparo da lataria à pintura em cabine e ao polimento final. Atendemos particulares, seguradoras e locadoras.</p>
  </div>
</section>
<section class="svc-hub" aria-label="Lista de serviços">
  <div class="wrap svc-hub__grid">
    ${services.map(
      (s, i) => html`<article class="svc-card" data-reveal style="--i:${i}">
      <a href="/servicos/${s.slug}/" class="svc-card__media" tabindex="-1" aria-hidden="true">${picture(s.image, { alt: '', sizes: '(min-width: 64em) 560px, (min-width: 40em) 46vw, 92vw', maxWidth: 800, priority: i < 2 })}</a>
      <div class="svc-card__body">
        <h2><a href="/servicos/${s.slug}/">${s.h1}</a></h2>
        <p>${s.summary}</p>
        <p class="svc-card__more">${s.capsule.split('. ')[0]}.</p>
        <a class="link-arrow" href="/servicos/${s.slug}/">Saiba mais sobre ${s.name.toLowerCase()} ${icon('arrow')}</a>
      </div>
    </article>`,
    )}
  </div>
</section>
${ctaBand({ title: 'Não sabe qual serviço precisa?', text: 'Mande fotos pelo WhatsApp: a gente avalia e diz o que o carro precisa.' })}`;

  return page({
    path,
    title,
    description,
    ogImage: `${SITE_URL}/og/servicos.jpg`,
    ogImageAlt: 'Serviços de funilaria e pintura da Soberano Car',
    current: 'servicos',
    schema: graph(
      businessSchema(),
      websiteSchema(),
      webPageSchema({ path, title, description, image: imageUrl('banner-soberano-car'), type: 'CollectionPage', dateModified: assets.builtAt, crumbs }),
      {
        '@type': 'ItemList',
        itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/servicos/${s.slug}/`, name: s.h1 })),
      },
    ),
    body,
  });
}

/* ------------------------------------------------------------------ */
/* /politica-de-privacidade/                                          */
/* ------------------------------------------------------------------ */
export function renderPrivacy(): string {
  const path = '/politica-de-privacidade/';
  const title = 'Política de Privacidade | Soberano Car';
  const description =
    'Como a Soberano Car trata dados pessoais e cookies no site, conforme a LGPD (Lei nº 13.709/2018): formulário, WhatsApp, medição de visitas e seus direitos.';
  const crumbs: Crumb[] = [
    { name: 'Início', path: '/' },
    { name: 'Política de privacidade', path },
  ];
  const updated = new Date(assets.builtAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  const body = html`
<section class="phead phead--compact" aria-labelledby="page-title">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <h1 id="page-title" class="phead__title">Política de privacidade</h1>
    <p class="phead__lead">Atualizada em ${updated}.</p>
  </div>
</section>
<article class="legal">
  <div class="wrap legal__in">
    <p>Esta política explica como a ${business.legalName} (CNPJ ${business.cnpj}), com endereço na ${business.address.streetFull}, ${business.address.district}, ${business.address.city} – ${business.address.state}, CEP ${business.address.postalCode}, trata os dados pessoais de quem visita este site, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
    <h2>Dados que você envia</h2>
    <p>Ao enviar o formulário de orçamento, nome, telefone, modelo do carro, serviço e mensagem são enviados para a equipe da Soberano Car e guardados numa planilha de atendimento, apenas para responder ao seu pedido (LGPD, art. 7º, V e IX). Junto vão a página em que você estava e, se você chegou por um anúncio, a origem da visita (parâmetros utm e identificadores de clique), guardados por até 90 dias no seu navegador. Em seguida, o texto também é aberto no WhatsApp, onde você decide se manda; a conversa segue as regras do WhatsApp.</p>
    <p>Se você escrever para nossos e-mails ou ligar, usamos os dados apenas para atender o seu contato.</p>
    <h2>Cookies e medição de visitas</h2>
    <p>Usamos o Google Tag Manager para medir as visitas e entender quais páginas são mais úteis. Os cookies de medição e de publicidade funcionam desde a sua primeira visita. Se você clicar em “Não quero” no aviso de cookies, paramos a medição na hora, apagamos esses cookies e não os carregamos mais nas próximas visitas. Para mudar sua escolha, apague os dados do site no seu navegador e o aviso volta a aparecer.</p>
    <h2>Compartilhamento</h2>
    <p>Não vendemos nem cedemos seus dados. Eles podem passar por fornecedores necessários ao funcionamento do site e do atendimento, como a hospedagem (Cloudflare), o WhatsApp, o Google e a ferramenta de planilhas e automação usada no atendimento, cada um com sua própria política de privacidade.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir a confirmação, o acesso, a correção ou a exclusão dos seus dados, além de informações sobre o compartilhamento, escrevendo para <a href="mailto:${business.email}">${business.email}</a>.</p>
    <h2>Contato</h2>
    <p>Dúvidas sobre esta política: <a href="mailto:${business.email}">${business.email}</a> ou ${business.phones.landline.display}.</p>
  </div>
</article>`;

  return page({
    path,
    title,
    description,
    ogImage: `${SITE_URL}/og/home.jpg`,
    ogImageAlt: 'Soberano Car, funilaria e pintura em São Paulo',
    schema: graph(websiteSchema(), webPageSchema({ path, title, description, image: imageUrl('fachada-salao-principal'), dateModified: assets.builtAt, crumbs })),
    body,
  });
}

/* ------------------------------------------------------------------ */
/* 404                                                                */
/* ------------------------------------------------------------------ */
export function render404(): string {
  const body = html`
<section class="nf" aria-labelledby="page-title">
  <div class="wrap nf__in">
    <p class="nf__code" aria-hidden="true">404</p>
    <h1 id="page-title" class="phead__title">Esta página não existe mais</h1>
    <p class="phead__lead">O site da Soberano Car foi renovado e alguns endereços mudaram. Estes caminhos levam ao que você procura:</p>
    <ul class="nf__links">
      <li><a class="link-arrow" href="/">Página inicial ${icon('arrow')}</a></li>
      <li><a class="link-arrow" href="/servicos/">Serviços ${icon('arrow')}</a></li>
      <li><a class="link-arrow" href="/antes-e-depois/">Antes e depois ${icon('arrow')}</a></li>
      <li><a class="link-arrow" href="/#contato">Contato ${icon('arrow')}</a></li>
    </ul>
    <a class="btn btn--red btn--lg" href="${waLink()}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Falar no WhatsApp</a>
  </div>
</section>`;
  return page({
    path: '/404',
    title: 'Página não encontrada | Soberano Car',
    description: 'A página que você procurou não foi encontrada no site da Soberano Car.',
    ogImage: `${SITE_URL}/og/home.jpg`,
    ogImageAlt: 'Soberano Car',
    schema: graph(websiteSchema()),
    body,
    noindex: true,
  });
}
