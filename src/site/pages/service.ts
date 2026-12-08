import { business, services, waLink, repairById, SITE_URL, type Service } from '../data.ts';
import { html } from '../html.ts';
import { icon } from '../icons.ts';
import { picture, preloadImage, imageUrl } from '../img.ts';
import { compare, faqList, breadcrumbs, ctaBand } from '../components.ts';
import { page, assets } from '../layout.ts';
import { businessSchema, websiteSchema, webPageSchema, faqSchema, serviceSchema, graph, type Crumb } from '../schema.ts';

export const pathFor = (s: Service) => `/servicos/${s.slug}/`;

export function render(s: Service): string {
  const path = pathFor(s);
  const crumbs: Crumb[] = [
    { name: 'Início', path: '/' },
    { name: 'Serviços', path: '/servicos/' },
    { name: s.name, path },
  ];
  const heroSizes = '(min-width: 64em) 540px, 100vw';
  const msg = `Olá! Vim pelo site e quero um orçamento de ${s.name.toLowerCase()}.`;
  const others = services.filter((x) => x.slug !== s.slug);

  const body = html`
<section class="shero" aria-labelledby="page-title">
  <div class="wrap">${breadcrumbs(crumbs)}</div>
  <div class="wrap shero__grid">
    <div class="shero__copy">
      <h1 id="page-title" class="shero__title">${s.h1}</h1>
      <p class="shero__lead">${s.summary} Oficina no ${business.address.district}, Zona Oeste, com mais de ${business.experienceYears} anos no ramo automotivo.</p>
      <div class="hero__ctas">
        <a class="btn btn--red btn--lg" href="${waLink(msg)}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Orçamento pelo WhatsApp</a>
        <a class="btn btn--line btn--lg" href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}${business.phones.landline.display}</a>
      </div>
    </div>
    <div class="shero__media">
      ${picture(s.image, { alt: s.imageAlt, sizes: heroSizes, priority: true, className: 'shero__img', maxWidth: 800 })}
    </div>
  </div>
</section>

<section class="capsule" aria-labelledby="capsule-title">
  <div class="wrap capsule__in" data-reveal>
    <h2 id="capsule-title" class="capsule__q">${s.capsuleQuestion}</h2>
    <p class="capsule__a">${s.capsule}</p>
  </div>
</section>

<section class="detail" aria-labelledby="when-title">
  <div class="wrap detail__grid">
    <div class="detail__when" data-reveal>
      <h2 id="when-title" class="h-section">${s.when.title}</h2>
      <ul class="ticks">${s.when.items.map((it) => html`<li>${icon('check')}${it}</li>`)}</ul>
    </div>
    <div class="detail__how" data-reveal>
      <h2 class="h-section">${s.howTitle}</h2>
      <ol class="mini-steps">
        ${s.how.map((h, i) => html`<li><span class="mini-steps__n" aria-hidden="true">${i + 1}</span><div><h3>${h.title}</h3><p>${h.text}</p></div></li>`)}
      </ol>
    </div>
  </div>
</section>

<section class="prose-sec" aria-labelledby="extra-title">
  <div class="wrap prose-sec__in" data-reveal>
    <h2 id="extra-title" class="h-section">${s.extra.title}</h2>
    ${s.extra.paragraphs.map((p) => html`<p>${p}</p>`)}
  </div>
</section>

<section class="ba ba--service" aria-labelledby="ba-title">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal>
      <div>
        <h2 id="ba-title" class="h-section">Antes e depois</h2>
        <p>Arraste a barra para comparar. Reparos reais feitos na oficina.</p>
      </div>
      <a class="btn btn--line" href="/antes-e-depois/">Ver galeria completa ${icon('arrow')}</a>
    </header>
    <div class="ba__grid ba__grid--${Math.min(s.repairs.length, 3)}">
      ${s.repairs.slice(0, 3).map((id) => compare(repairById(id), { sizes: '(min-width: 64em) 380px, (min-width: 40em) 45vw, 92vw' }))}
    </div>
  </div>
</section>

<section class="faq-sec" aria-labelledby="faq-title">
  <div class="wrap faq-sec__grid">
    <header class="faq-sec__head" data-reveal>
      <h2 id="faq-title" class="h-section">Dúvidas sobre ${s.name.toLowerCase()}</h2>
      <p>Outras perguntas? Veja as <a href="/#duvidas">perguntas frequentes</a> ou fale com a gente.</p>
    </header>
    ${faqList(s.faqs, `faq-${s.slug}`)}
  </div>
</section>

${ctaBand({ title: `Precisa de ${s.name.toLowerCase()}?`, text: 'Mande fotos do carro pelo WhatsApp e receba uma estimativa. O orçamento final é feito na avaliação presencial.', message: msg })}

<section class="others" aria-labelledby="others-title">
  <div class="wrap">
    <h2 id="others-title" class="h-section">Outros serviços</h2>
    <ul class="others__list">
      ${others.map(
        (o) => html`<li><a class="others__link" href="${pathFor(o)}">
        ${picture(o.image, { alt: '', sizes: '(min-width: 48em) 120px, 96px', maxWidth: 320 })}
        <span><strong>${o.name}</strong>${o.summary}</span>${icon('arrow')}</a></li>`,
      )}
    </ul>
  </div>
</section>`;

  return page({
    path,
    title: s.title,
    description: s.metaDescription,
    ogImage: `${SITE_URL}/og/${s.slug}.jpg`,
    ogImageAlt: `${s.h1} na Soberano Car`,
    preload: preloadImage(s.image, heroSizes, 800),
    current: 'servicos',
    schema: graph(
      businessSchema(),
      websiteSchema(),
      webPageSchema({ path, title: s.title, description: s.metaDescription, image: imageUrl(s.image), dateModified: assets.builtAt, crumbs }),
      serviceSchema(s),
      faqSchema(s.faqs, path),
    ),
    body,
  });
}
