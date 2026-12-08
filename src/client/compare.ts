/**
 * Comparador antes/depois.
 * - Arraste (mouse, caneta ou toque) em qualquer ponto da foto.
 * - Teclado e leitor de tela usam o <input type="range"> interno.
 * - No hero, a alça faz uma varredura única ao entrar na tela.
 */
import { reducedMotion } from './util.ts';

function setup(el: HTMLElement): void {
  const range = el.querySelector<HTMLInputElement>('.cmp__range');
  if (!range) return;
  let dragging = false;
  let introRunning = false;

  const set = (v: number) => {
    const pos = Math.max(0, Math.min(100, v));
    el.style.setProperty('--pos', `${pos}%`);
    range.value = String(Math.round(pos));
    range.setAttribute('aria-valuetext', `${Math.round(pos)}% antes`);
    el.classList.toggle('is-left', pos < 12);
    el.classList.toggle('is-right', pos > 88);
  };

  const fromPointer = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    introRunning = false;
    dragging = true;
    el.classList.add('is-dragging');
    el.setPointerCapture(e.pointerId);
    // no toque, só move depois do primeiro arraste horizontal (um toque para rolar não pula a alça)
    if (e.pointerType === 'mouse') fromPointer(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (dragging) fromPointer(e);
  });
  const stop = () => {
    dragging = false;
    el.classList.remove('is-dragging');
  };
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  // toque: o gesto vertical continua rolando a página (touch-action: pan-y no CSS)
  range.addEventListener('input', () => {
    introRunning = false;
    set(Number(range.value));
  });

  if (el.hasAttribute('data-intro') && !reducedMotion()) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((en) => en.isIntersecting)) return;
        io.disconnect();
        introRunning = true;
        // 50 → 82 → 18 → 50: mostra que a foto é interativa, uma vez só
        const keys = [50, 82, 18, 50];
        const seg = 650;
        const t0 = performance.now() + 500;
        const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        const tick = (now: number) => {
          if (!introRunning) return;
          const t = Math.max(0, now - t0);
          const i = Math.min(keys.length - 2, Math.floor(t / seg));
          const local = Math.min(1, (t - i * seg) / seg);
          const a = keys[i]!;
          const b = keys[i + 1]!;
          set(a + (b - a) * ease(local));
          if (t < seg * (keys.length - 1)) requestAnimationFrame(tick);
          else introRunning = false;
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
  }
}

export function initCompare(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-compare]').forEach(setup);
}
