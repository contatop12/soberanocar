import {
  business,
  services,
  strengths,
  processSteps,
  halls,
  testimonials,
  homeFaqs,
  repairById,
  waLink,
  SITE_URL,
} from '../data.ts';
import { html, raw } from '../html.ts';
import { icon, type IconName } from '../icons.ts';
import { picture, preloadImage, imageUrl } from '../img.ts';
import { compare, faqList, splitWords } from '../components.ts';
import { page, assets } from '../layout.ts';
import { businessSchema, websiteSchema, webPageSchema, faqSchema, graph } from '../schema.ts';

export const path = '/';

export function render(): string {
  const title = 'Soberano Car | Funilaria e Pintura em São Paulo – Zona Oeste';
  const description =
    'Oficina de funilaria e pintura no Jardim Ipanema, São Paulo, há mais de 30 anos no ramo. Atendemos seguradoras e locadoras, com leva e traz. Orçamento no WhatsApp.';
  const hero = repairById('kwid-frente');
  const heroSizes = '(min-width: 64em) 560px, (min-width: 40em) 80vw, 100vw';
  const wa = waLink();

  const body = html`
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <h1 id="hero-title" class="hero__title">${splitWords('Funilaria e pintura em São Paulo')}</h1>
      <p class="hero__lead">Reparo bem feito é aquele que ninguém percebe. Há mais de ${business.experienceYears} anos no ramo automotivo, cuidamos de cada carro com qualidade e agilidade, do ralado no para-choque à colisão frontal.</p>
      <div class="hero__ctas">
        <a class="btn btn--red btn--lg" href="${wa}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Pedir orçamento pelo WhatsApp</a>
        <a class="btn btn--line btn--lg" href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}${business.phones.landline.display}</a>
      </div>
      <ul class="hero__facts">
        <li>${icon('truck')}Buscamos e levamos seu carro</li>
        <li>${icon('shield')}Atendemos seguradoras e locadoras</li>
        <li>${icon('ruler')}${business.areaTotal} m² em três salões</li>
      </ul>
    </div>
    <div class="hero__media">
      ${compare(hero, { sizes: heroSizes, priority: true, intro: true, caption: false })}
      <p class="hero__cap"><strong>${hero.title}:</strong> ${hero.detail} <a href="/antes-e-depois/">Ver os 8 reparos ${icon('arrow')}</a></p>
    </div>
  </div>
</section>

<section class="pledge" aria-labelledby="pledge-title">
  <div class="wrap pledge__grid">
    <div class="pledge__head" data-reveal>
      <h2 id="pledge-title" class="h-display">Deixe seu carro na mão de quem entende</h2>
      <p>100% de satisfação garantida. Nosso compromisso é a qualidade e a agilidade no atendimento de cada veículo confiado à equipe.</p>
    </div>
    <ul class="pledge__list">
      ${strengths.map(
        (s, i) => html`<li class="pledge__item" data-reveal style="--i:${i}">
        <span class="pledge__icon">${icon(s.icon as IconName)}</span>
        <h3>${s.title}</h3>
        <p>${s.text}</p>
      </li>`,
      )}
    </ul>
  </div>
  <div class="wrap">
    <div class="insurers" data-reveal>
      ${icon('shield')}
      <p><strong>Atendemos seguradoras e locadoras de veículos.</strong> E se o seu carro ainda não tem seguro: todo reparo bem executado é aceito por qualquer companhia de seguro.</p>
    </div>
  </div>
</section>

<section id="servicos" class="svc" aria-labelledby="svc-title">
  <div class="wrap">
    <header class="sec-head sec-head--light" data-reveal>
      <h2 id="svc-title" class="h-display">Serviços</h2>
      <p>Funilaria, pintura, polimento e recuperação de peças feitos na mesma estrutura, do reparo ao acabamento.</p>
    </header>
    <ul class="svc__list" data-svc>
      ${services.map(
        (s, i) => html`<li class="svc__item" data-reveal style="--i:${i}">
        <a class="svc__link" href="/servicos/${s.slug}/" data-svc-item="${i}">
          <span class="svc__name">${s.name}</span>
          <span class="svc__text">${s.summary}</span>
          <span class="svc__go">Ver serviço ${icon('arrow')}</span>
          ${picture(s.image, { alt: s.imageAlt, sizes: '(min-width: 48em) 1px, 30vw', className: 'svc__thumb', maxWidth: 480 })}
        </a>
      </li>`,
      )}
    </ul>
    <div class="svc__preview" aria-hidden="true" data-svc-preview>
      ${services.map((s) => picture(s.image, { alt: '', sizes: '340px', maxWidth: 800 }))}
    </div>
  </div>
</section>

<section class="steps" aria-labelledby="steps-title">
  <div class="wrap">
    <header class="sec-head" data-reveal>
      <h2 id="steps-title" class="h-display">Do orçamento à entrega</h2>
      <p>Como funciona um reparo na Soberano Car, da primeira foto até a chave na sua mão.</p>
    </header>
    <ol class="steps__list" data-steps>
      ${processSteps.map(
        (s, i) => html`<li class="step" data-reveal style="--i:${i}">
        <span class="step__n" aria-hidden="true">${i + 1}</span>
        <h3>${s.title}</h3>
        <p>${s.text}</p>
      </li>`,
      )}
    </ol>
    <p class="steps__cta" data-reveal><a class="btn btn--red" href="${waLink('Olá! Quero mandar fotos do meu carro para um orçamento.')}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Mandar fotos do carro</a></p>
  </div>
</section>

<section id="antes-e-depois" class="ba" aria-labelledby="ba-title">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal>
      <div>
        <h2 id="ba-title" class="h-display">Antes e depois</h2>
        <p>Arraste a barra sobre a foto para comparar. São carros reais que passaram pela oficina.</p>
      </div>
      <a class="btn btn--line" href="/antes-e-depois/">Ver todos os reparos ${icon('arrow')}</a>
    </header>
    <div class="ba__grid">
      ${['onix-frente', 'fusca', 'tampa-saveiro'].map((id) =>
        compare(repairById(id), { sizes: '(min-width: 64em) 380px, (min-width: 40em) 45vw, 92vw' }),
      )}
    </div>
  </div>
</section>

<section class="pickup" aria-labelledby="pickup-title">
  ${picture('detailing-11', { alt: '', sizes: '100vw', className: 'pickup__bg', maxWidth: 1920 })}
  <div class="wrap pickup__in" data-reveal>
    <h2 id="pickup-title" class="pickup__title">Sem tempo? Buscamos e levamos seu carro.</h2>
    <p>Combine pelo WhatsApp: a gente retira o carro, faz o reparo e devolve pronto.</p>
    <a class="btn btn--red btn--lg" href="${waLink('Olá! Gostaria de agendar a retirada do meu carro para orçamento.')}" target="_blank" rel="noopener" data-track="whatsapp">${icon('truck')}Agendar a retirada</a>
  </div>
</section>

<section id="estrutura" class="halls" aria-labelledby="halls-title">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal>
      <div>
        <h2 id="halls-title" class="h-display">Conheça nossa estrutura</h2>
        <p>A oficina tem <strong><span data-count="${business.areaTotal}">${business.areaTotal}</span> m²</strong> divididos em três salões vizinhos na Avenida Alexios Jafet, no Jardim Ipanema. Cada etapa do reparo tem seu próprio espaço.</p>
      </div>
    </header>
    <div class="halls__list" data-gallery>
      ${halls.map(
        (h, hi) => html`<article class="hall hall--${hi + 1}" data-reveal>
        <header class="hall__head">
          <p class="hall__area"><span data-count="${h.area}">${h.area}</span>&nbsp;m²</p>
          <h3>${h.name} <span class="hall__num">nº ${h.number}</span></h3>
          ${h.areaNote ? html`<p class="hall__note">${h.areaNote}</p>` : ''}
          <p>${h.text}</p>
        </header>
        <ul class="hall__photos">
          ${h.photos.map(
            (p) => html`<li><button class="hall__photo" type="button" data-lb-src="${imageUrl(p.image, 1024).replace(SITE_URL, '')}" data-lb-caption="${p.caption}" aria-label="Ampliar foto: ${p.caption}">
            ${picture(p.image, { alt: p.caption, sizes: '(min-width: 64em) 260px, (min-width: 40em) 30vw, 45vw', maxWidth: 640 })}
            <span class="hall__zoom" aria-hidden="true">${icon('zoom')}</span>
          </button><span class="hall__cap">${p.caption}</span></li>`,
          )}
        </ul>
      </article>`,
      )}
    </div>
  </div>
</section>

<section id="depoimentos" class="quotes" aria-labelledby="quotes-title">
  <div class="wrap">
    <header class="sec-head sec-head--split" data-reveal>
      <h2 id="quotes-title" class="h-display">O que dizem nossos clientes</h2>
      <a class="btn btn--line" href="${business.maps.place}" target="_blank" rel="noopener">${icon('google')}Ver avaliações no Google</a>
    </header>
    <ul class="quotes__list">
      ${testimonials.map(
        (t, i) => html`<li data-reveal style="--i:${i}">
        <figure class="quote">
          ${icon('quote', 'quote__mark')}
          <blockquote><p>${t.text}</p></blockquote>
          <figcaption>${t.name} <span>avaliação no Google</span></figcaption>
        </figure>
      </li>`,
      )}
    </ul>
  </div>
</section>

<section id="duvidas" class="faq-sec" aria-labelledby="faq-title">
  <div class="wrap faq-sec__grid">
    <header class="faq-sec__head" data-reveal>
      <h2 id="faq-title" class="h-display">Perguntas frequentes</h2>
      <p>Não encontrou sua dúvida? Escreva para <a href="mailto:${business.emailAlt}">${business.emailAlt}</a> ou chame no WhatsApp.</p>
      <a class="btn btn--red" href="${wa}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Tirar dúvida no WhatsApp</a>
    </header>
    ${faqList(homeFaqs, 'faq-home')}
  </div>
</section>

<section id="contato" class="contact" aria-labelledby="contact-title">
  <div class="wrap contact__grid">
    <div class="contact__form-wrap" data-reveal>
      <h2 id="contact-title" class="h-display">Entre em contato e peça seu orçamento</h2>
      <p>Preencha os campos e a mensagem abre pronta no WhatsApp. Se puder, anexe fotos do dano na conversa.</p>
      <form class="form" data-lead-form novalidate>
        <div class="form__hp" aria-hidden="true"><label>Não preencha este campo<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
        <div class="form__row">
          <label class="field"><span class="field__label">Nome</span><input name="nome" type="text" autocomplete="name" required maxlength="80"><span class="field__err" data-err>Informe seu nome.</span></label>
          <label class="field"><span class="field__label">Telefone ou WhatsApp</span><input name="telefone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="(11) 90000-0000" data-phone><span class="field__err" data-err>Confira o número: informe um telefone válido com DDD.</span></label>
        </div>
        <div class="form__row">
          <label class="field"><span class="field__label">Modelo do carro <small>(opcional)</small></span><input name="modelo" type="text" maxlength="60" placeholder="Ex.: Onix 2019"></label>
          <label class="field"><span class="field__label">Serviço</span>
            <select name="servico">
              <option value="">Ainda não sei</option>
              ${services.map((s) => html`<option>${s.name}</option>`)}
              <option>Sinistro pelo seguro</option>
              <option>Leva e traz</option>
            </select>
          </label>
        </div>
        <label class="field"><span class="field__label">Mensagem <small>(opcional)</small></span><textarea name="mensagem" rows="4" maxlength="600" placeholder="Conte o que aconteceu com o carro"></textarea></label>
        <p class="form__note">${icon('shield')}Ao enviar, seus dados vão para a equipe da Soberano Car, que os usa só para responder ao seu pedido, e a mensagem abre no WhatsApp. Veja a <a href="/politica-de-privacidade/">política de privacidade</a>.</p>
        <button class="btn btn--red btn--lg form__submit" type="submit">${icon('whatsapp')}Enviar pelo WhatsApp</button>
        <p class="form__status" role="status" aria-live="polite" data-form-status></p>
      </form>
    </div>
    <aside class="contact__info" aria-label="Contatos e endereço" data-reveal>
      <ul class="contact__list">
        <li><a href="${wa}" target="_blank" rel="noopener" data-track="whatsapp"><span class="contact__icon">${icon('whatsapp')}</span><span><small>WhatsApp</small>${business.phones.whatsapp.display}</span></a></li>
        <li><a href="tel:${business.phones.landline.e164}" data-track="phone"><span class="contact__icon">${icon('phone')}</span><span><small>Telefone</small>${business.phones.landline.display}</span></a></li>
        <li><a href="tel:${business.phones.landline2.e164}" data-track="phone"><span class="contact__icon">${icon('phone')}</span><span><small>Telefone</small>${business.phones.landline2.display}</span></a></li>
        <li><a href="mailto:${business.email}" data-track="email"><span class="contact__icon">${icon('mail')}</span><span><small>E-mail</small>${business.email}</span></a></li>
        <li><a href="${business.maps.directions}" target="_blank" rel="noopener" data-track="directions"><span class="contact__icon">${icon('pin')}</span><span><small>Endereço</small>${business.address.street}, ${business.address.district}, ${business.address.city} – ${business.address.state}, ${business.address.postalCode}</span></a></li>
      </ul>
      <div class="map" data-map="${business.maps.embed}">
        <div class="map__facade">
          ${icon('pin', 'map__pin')}
          <p><strong>Av. Alexios Jafet, 346</strong><br>Jardim Ipanema, região do Jaraguá</p>
          <div class="map__actions">
            <button class="btn btn--light btn--sm" type="button" data-map-load>Carregar mapa</button>
            <a class="btn btn--red btn--sm" href="${business.maps.directions}" target="_blank" rel="noopener" data-track="directions">${icon('route')}Traçar rota</a>
          </div>
        </div>
      </div>
    </aside>
  </div>
</section>`;

  return page({
    path,
    title,
    description,
    ogImage: `${SITE_URL}/og/home.jpg`,
    ogImageAlt: 'Soberano Car, funilaria e pintura em São Paulo',
    preload: html`${preloadImage(hero.after, heroSizes)}${preloadImage(hero.before, heroSizes)}`,
    schema: graph(
      businessSchema(),
      websiteSchema(),
      webPageSchema({ path, title, description, image: imageUrl('banner-soberano-car'), dateModified: assets.builtAt }),
      faqSchema(homeFaqs, path),
    ),
    body,
    lightbox: true,
  }).replace('<body>', raw('<body class="is-home">').value);
}
