import { $ } from './util.ts';

const KEY = 'sc-consent';
const GTM_ID = 'GTM-KD6492V';

const read = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const save = (v: 'granted' | 'denied') => {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* modo privado: ignora */
  }
};

let gtmLoaded = false;
/** Carrega o GTM sem competir com o carregamento da página (após interação ou ocioso). */
function loadGtm(): void {
  if (gtmLoaded) return;
  gtmLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(s);
}

function scheduleGtm(): void {
  const go = () => {
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => removeEventListener(ev, go));
    loadGtm();
  };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) =>
    addEventListener(ev, go, { once: true, passive: true }),
  );
  // sem interação, carrega quando o navegador estiver ocioso
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void })
    .requestIdleCallback;
  if (idle) idle(go, { timeout: 6000 });
  else setTimeout(go, 4000);
}

export function initConsent(): void {
  const banner = $('[data-consent]');
  const state = read();
  // GTM carrega sempre em modo de consentimento (sem cookies até o "Aceitar")
  scheduleGtm();
  if (!banner || state) return;
  setTimeout(() => (banner.hidden = false), 1200);
  const decide = (v: 'granted' | 'denied') => {
    save(v);
    window.gtag?.('consent', 'update', {
      ad_storage: v,
      ad_user_data: v,
      ad_personalization: v,
      analytics_storage: v,
    });
    window.dataLayer.push({ event: v === 'granted' ? 'consentimento_aceito' : 'consentimento_recusado' });
    banner.hidden = true;
  };
  $('[data-consent-accept]', banner)?.addEventListener('click', () => decide('granted'));
  $('[data-consent-reject]', banner)?.addEventListener('click', () => decide('denied'));
}
