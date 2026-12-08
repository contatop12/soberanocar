import { business, waLink, repairTags, type Faq, type Repair } from './data.ts';
import { html, type Raw } from './html.ts';
import { icon } from './icons.ts';
import { picture } from './img.ts';
import type { Crumb } from './schema.ts';

export interface CompareOptions {
  sizes: string;
  priority?: boolean;
  /** anima a alça uma vez quando entra na tela (usado no hero) */
  intro?: boolean;
  headingLevel?: 'h2' | 'h3';
  caption?: boolean;
}

/**
 * Comparador antes/depois. A imagem "antes" fica por cima, recortada por clip-path
 * segundo --pos. O <input type=range> garante teclado e leitor de tela.
 */
export function compare(r: Repair, o: CompareOptions): Raw {
  const H = o.headingLevel ?? 'h3';
  const cap = o.caption ?? true;
  return html`<figure class="cmp-card" data-tags="${r.tags.join(' ')}">
  <div class="cmp" data-compare${o.intro ? html` data-intro` : ''} style="--pos:50%">
    ${picture(r.after, { alt: `${r.title} depois do reparo na Soberano Car`, sizes: o.sizes, priority: o.priority, className: 'cmp__img' })}
    <div class="cmp__before">${picture(r.before, { alt: `${r.title} antes do reparo`, sizes: o.sizes, priority: o.priority, className: 'cmp__img' })}</div>
    <span class="tape tape--l" aria-hidden="true">Antes</span>
    <span class="tape tape--r" aria-hidden="true">Depois</span>
    <span class="cmp__handle" aria-hidden="true"><span class="cmp__knob">${icon('drag')}</span></span>
    <input class="cmp__range" type="range" min="0" max="100" value="50" step="1" aria-label="Comparar antes e depois: ${r.title}" aria-valuetext="50% antes">
  </div>
  ${
    cap
      ? html`<figcaption class="cmp-card__cap">
    ${H === 'h2' ? html`<h2 class="cmp-card__title">${r.title}</h2>` : html`<h3 class="cmp-card__title">${r.title}</h3>`}
    <p>${r.detail}</p>
    <ul class="chips chips--static" aria-label="Tipo de reparo">${r.tags.map((t) => html`<li>${repairTags[t]}</li>`)}</ul>
  </figcaption>`
      : ''
  }
</figure>`;
}

export function faqList(faqs: Faq[], name = 'faq'): Raw {
  return html`<div class="faq">
  ${faqs.map(
    (f, i) => html`<details class="faq__item" name="${name}"${i === 0 ? html` open` : ''}>
    <summary class="faq__q"><h3>${f.q}</h3><span class="faq__icon" aria-hidden="true">${icon('plus')}</span></summary>
    <div class="faq__a"><p>${f.a}</p></div>
  </details>`,
  )}
</div>`;
}

export function breadcrumbs(crumbs: Crumb[]): Raw {
  return html`<nav class="crumbs" aria-label="Você está em">
  <ol>
    ${crumbs.map((c, i) =>
      i === crumbs.length - 1
        ? html`<li><span aria-current="page">${c.name}</span></li>`
        : html`<li><a href="${c.path}">${c.name}</a></li>`,
    )}
  </ol>
</nav>`;
}

export function ctaBand(o: { title: string; text: string; message?: string; id?: string }): Raw {
  return html`<section class="band" aria-labelledby="${o.id ?? 'cta-band'}">
  <div class="wrap band__in" data-reveal>
    <div>
      <h2 id="${o.id ?? 'cta-band'}" class="band__title">${o.title}</h2>
      <p class="band__text">${o.text}</p>
    </div>
    <div class="band__actions">
      <a class="btn btn--red btn--lg" href="${waLink(o.message)}" target="_blank" rel="noopener" data-track="whatsapp">${icon('whatsapp')}Chamar no WhatsApp</a>
      <a class="btn btn--light btn--lg" href="tel:${business.phones.landline.e164}" data-track="phone">${icon('phone')}${business.phones.landline.display}</a>
    </div>
  </div>
</section>`;
}

/** Divide um título em palavras para a animação de entrada (feita só com CSS). */
export function splitWords(text: string): Raw {
  return html`${text.split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="w"><span style="--w:${i}">${w}</span></span>`)}`;
}
