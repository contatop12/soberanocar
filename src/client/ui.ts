import { $, $$, getAttribution, reducedMotion, track } from './util.ts';
import { telefoneBrasileiro } from '../worker/antispam.ts';

/* ---------------- Header, menu, navegação ativa, dock ---------------- */
export function initNav(): void {
  const hdr = $('[data-hdr]');
  const toggle = $<HTMLButtonElement>('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const dock = $('.dock');

  const setOpen = (open: boolean) => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr')!.textContent = open ? 'Fechar menu' : 'Abrir menu';
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  toggle?.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 64em)').addEventListener('change', () => setOpen(false));

  // submenu de Serviços (desktop): o botão abre e fecha; o hover é só CSS
  for (const item of $$('[data-sub]')) {
    const btn = item.querySelector<HTMLButtonElement>('[data-sub-toggle]');
    if (!btn) continue;
    const setSub = (open: boolean) => {
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.sr')!.textContent = open ? 'Ocultar serviços' : 'Mostrar serviços';
    };
    btn.addEventListener('click', () => setSub(btn.getAttribute('aria-expanded') !== 'true'));
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget as Node | null)) setSub(false);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && item.classList.contains('is-open')) {
        e.stopPropagation();
        setSub(false);
        btn.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (!item.contains(e.target as Node)) setSub(false);
    });
  }

  // header com sombra depois de rolar; dock aparece depois da primeira dobra
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    hdr?.classList.toggle('is-stuck', y > 40);
    dock?.classList.toggle('is-on', y > innerHeight * 0.6);
    if (!CSS.supports('animation-timeline: scroll()')) {
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--scroll', String(max > 0 ? y / max : 0));
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  onScroll();

  // marca no menu a seção visível (só na home)
  const links = $$<HTMLAnchorElement>('[data-nav]');
  const sections = links
    .map((a) => document.getElementById(a.dataset.nav!))
    .filter((s): s is HTMLElement => Boolean(s));
  if (sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          links.forEach((a) => {
            if (a.dataset.nav === en.target.id) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
  }
}

/* ---------------- Revelação ao rolar, contadores e trilho do processo ---------------- */
export function initReveal(): void {
  const items = $$('[data-reveal], .step');
  if (!('IntersectionObserver' in window) || reducedMotion()) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );
    items.forEach((el) => io.observe(el));
  }

  // contadores (m²): contam a partir de zero quando entram na tela
  const counters = $$('[data-count]');
  if (counters.length && !reducedMotion()) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          io.unobserve(en.target);
          const el = en.target as HTMLElement;
          const end = Number(el.dataset.count);
          const t0 = performance.now();
          const dur = 1400;
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / dur);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 4))));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.6 },
    );
    counters.forEach((c) => {
      c.textContent = '0';
      io.observe(c);
    });
  }

  // trilho do processo: preenche conforme a seção atravessa a tela
  const steps = $('[data-steps]');
  if (steps) {
    if (reducedMotion()) {
      steps.style.setProperty('--fill', '1');
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = steps.getBoundingClientRect();
      const start = innerHeight * 0.85;
      const end = innerHeight * 0.35;
      const p = (start - r.top) / (start - end + r.height * 0.5);
      steps.style.setProperty('--fill', String(Math.max(0, Math.min(1, p))));
    };
    addEventListener('scroll', () => (raf ||= requestAnimationFrame(update)), { passive: true });
    update();
  }
}

/* ---------------- Serviços: prévia da foto segue o cursor ---------------- */
export function initServicePreview(): void {
  const list = $('[data-svc]');
  const preview = $('[data-svc-preview]');
  if (!list || !preview || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const pics = $$('picture', preview);
  const wrap = preview.parentElement!;
  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let raf = 0;
  const loop = () => {
    const dx = tx - x;
    x += dx * 0.16;
    y += (ty - y) * 0.16;
    const tilt = reducedMotion() ? 0 : Math.max(-8, Math.min(8, dx * 0.06));
    preview.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${tilt}deg)`;
    raf = Math.abs(dx) > 0.3 || Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  list.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect();
    tx = e.clientX - r.left - preview.offsetWidth / 2;
    ty = e.clientY - r.top - preview.offsetHeight / 2;
    if (!preview.classList.contains('is-on')) {
      x = tx;
      y = ty;
    }
    raf ||= requestAnimationFrame(loop);
  });
  list.addEventListener('pointerover', (e) => {
    const item = (e.target as Element).closest<HTMLElement>('[data-svc-item]');
    if (!item) return;
    const idx = Number(item.dataset.svcItem);
    pics.forEach((p, i) => p.classList.toggle('is-active', i === idx));
    preview.classList.add('is-on');
  });
  list.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
}

/* ---------------- Lightbox das fotos da estrutura ---------------- */
export function initLightbox(): void {
  const dlg = $<HTMLDialogElement>('[data-lightbox]');
  const triggers = $$<HTMLButtonElement>('[data-lb-src]');
  if (!dlg || !triggers.length) return;
  const img = $<HTMLImageElement>('[data-lb-img]', dlg)!;
  const cap = $('[data-lb-cap]', dlg)!;
  let idx = 0;
  let opener: HTMLElement | null = null;

  const show = (i: number) => {
    idx = (i + triggers.length) % triggers.length;
    const t = triggers[idx]!;
    img.src = t.dataset.lbSrc!;
    img.alt = t.dataset.lbCaption ?? '';
    cap.textContent = `${t.dataset.lbCaption ?? ''} (${idx + 1} de ${triggers.length})`;
    // reinicia a animação de entrada
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = '';
  };
  triggers.forEach((t, i) =>
    t.addEventListener('click', () => {
      opener = t;
      show(i);
      dlg.showModal();
    }),
  );
  $('[data-lb-prev]', dlg)?.addEventListener('click', () => show(idx - 1));
  $('[data-lb-next]', dlg)?.addEventListener('click', () => show(idx + 1));
  $('[data-lb-close]', dlg)?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  dlg.addEventListener('close', () => opener?.focus());
  // gesto de deslizar no celular
  let sx = 0;
  dlg.addEventListener('touchstart', (e) => (sx = e.touches[0]!.clientX), { passive: true });
  dlg.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0]!.clientX - sx;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );
}

/* ---------------- Filtro da galeria antes e depois ---------------- */
export function initFilter(): void {
  const group = $('[data-filter]');
  const grid = $('[data-filter-grid]');
  if (!group || !grid) return;
  const cards = $$('.cmp-card', grid);
  const empty = $('[data-filter-empty]');
  const buttons = $$<HTMLButtonElement>('[data-filter-tag]', group);
  const apply = (tag: string) => {
    let shown = 0;
    cards.forEach((c) => {
      const ok = !tag || (c.dataset.tags ?? '').split(' ').includes(tag);
      c.hidden = !ok;
      if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterTag === tag)));
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const tag = b.dataset.filterTag ?? '';
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (doc.startViewTransition && !reducedMotion()) doc.startViewTransition(() => apply(tag));
      else apply(tag);
      track('filtro_galeria', { filtro: tag || 'todos' });
    }),
  );
}

/* ---------------- Mapa sob demanda ---------------- */
export function initMap(): void {
  const map = $('[data-map]');
  const btn = $('[data-map-load]');
  if (!map || !btn) return;
  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = map.dataset.map!;
    iframe.title = 'Mapa: Soberano Car na Avenida Alexios Jafet, 346, Jardim Ipanema, São Paulo';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    map.querySelector('.map__facade')?.remove();
    map.append(iframe);
    track('mapa_carregado');
  });
}

/* ---------------- Formulário → WhatsApp ---------------- */
export function initLeadForm(): void {
  const form = $<HTMLFormElement>('[data-lead-form]');
  if (!form) return;
  const status = $('[data-form-status]', form);
  const phone = $<HTMLInputElement>('[data-phone]', form);

  // máscara simples: (11) 91234-5678
  phone?.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 6) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    phone.value = v;
  });

  const validate = (input: HTMLInputElement): boolean => {
    const field = input.closest('.field');
    let ok = input.value.trim().length >= 2;
    if (input === phone) ok = telefoneBrasileiro(input.value) !== '';
    field?.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  const required = $$<HTMLInputElement>('input[required]', form);
  required.forEach((i) => {
    const err = i.parentElement?.querySelector<HTMLElement>('[data-err]');
    if (err) {
      err.id = `err-${i.name}`;
      i.setAttribute('aria-describedby', err.id);
    }
    i.addEventListener('blur', () => i.value && validate(i));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const results = required.map(validate);
    if (results.includes(false)) {
      required[results.indexOf(false)]!.focus();
      if (status) status.textContent = 'Confira os campos destacados.';
      return;
    }
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? '').trim();
    const fields: [string, string][] = [
      ['Nome', get('nome')],
      ['Telefone', get('telefone')],
      ['Carro', get('modelo')],
      ['Serviço', get('servico')],
      ['Mensagem', get('mensagem')],
    ];
    const lines = [
      'Olá! Vim pelo site da Soberano Car e gostaria de um orçamento.',
      '',
      ...fields.filter(([, v]) => v).map(([k, v]) => `*${k}:* ${v}`),
    ];
    const url = `https://wa.me/5511954284367?text=${encodeURIComponent(lines.join('\n'))}`;
    // grava o lead na planilha da equipe (não bloqueia a abertura do WhatsApp)
    const attr = getAttribution();
    try {
      void fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          formulario: 'orcamento',
          nome: get('nome'),
          telefone: get('telefone'),
          modelo: get('modelo'),
          servico: get('servico'),
          mensagem: get('mensagem'),
          website: get('website'),
          pagina: location.pathname,
          landing: attr.landing,
          referrer: attr.referrer,
          utm: attr.utm,
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* o WhatsApp abre mesmo assim */
    }
    track('lead_formulario', { servico: get('servico') || 'nao_informado' });
    if (status) status.textContent = 'Abrindo o WhatsApp com sua mensagem…';
    window.open(url, '_blank', 'noopener');
  });
}

/* ---------------- Cliques de contato → dataLayer ---------------- */
export function initTracking(): void {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-track]');
    if (!a) return;
    track(`clique_${a.dataset.track}`, { link_url: a.getAttribute('href'), pagina: location.pathname });
  });
}
