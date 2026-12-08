export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(sel);

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] => [
  ...root.querySelectorAll<T>(sel),
];

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    __scDenied?: boolean;
  }
}

export const CONSENT_KEY = 'sc-consent';

/** Escolha guardada no aviso de cookies: 'granted', 'denied' ou null (ainda não respondeu / vencida). */
export function consentState(): 'granted' | 'denied' | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(CONSENT_KEY);
  } catch {
    /* modo privado */
  }
  if (!raw) raw = document.cookie.match(/(?:^|; )sc-consent=([^;]*)/)?.[1] ?? null;
  if (!raw) return null;
  const [v, exp] = raw.split('|');
  if (exp && Number(exp) < Date.now()) return null;
  return v === 'granted' || v === 'denied' ? v : null;
}

/** envia um evento ao dataLayer do GTM; não envia se o visitante recusou os cookies */
export function track(event: string, data: Record<string, unknown> = {}): void {
  if (consentState() === 'denied') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
}

/* ---------------- Origem do visitante (UTMs e ids de clique) ---------------- */
const ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'gbraid', 'wbraid'];
const ATTR_STORE = 'p12_attr';

/** guarda no navegador a origem da visita (válida por 90 dias) para enviar junto com o formulário */
export function captureAttribution(): void {
  try {
    const p = new URLSearchParams(location.search);
    const utm: Record<string, string> = {};
    for (const k of ATTR_KEYS) {
      const v = p.get(k);
      if (v) utm[k] = v.slice(0, 200);
    }
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 300) : '';
    if (Object.keys(utm).length) {
      localStorage.setItem(
        ATTR_STORE,
        JSON.stringify({ utm, landing: (location.pathname + location.search).slice(0, 300), referrer: ref, ts: Date.now() }),
      );
    } else if (ref && !localStorage.getItem(ATTR_STORE)) {
      localStorage.setItem(ATTR_STORE, JSON.stringify({ utm: {}, landing: location.pathname.slice(0, 300), referrer: ref, ts: Date.now() }));
    }
  } catch {
    /* armazenamento bloqueado: ignora */
  }
}

export function getAttribution(): { utm: Record<string, string>; landing: string; referrer: string } {
  try {
    const a = JSON.parse(localStorage.getItem(ATTR_STORE) || 'null');
    if (a && Date.now() - a.ts < 90 * 864e5) return { utm: a.utm || {}, landing: a.landing || '', referrer: a.referrer || '' };
  } catch {
    /* ignora */
  }
  return { utm: {}, landing: '', referrer: '' };
}
