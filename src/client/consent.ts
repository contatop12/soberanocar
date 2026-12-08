import { $, CONSENT_KEY, consentState } from './util.ts';

const GTM_ID = 'GTM-KD6492V';
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const TRACKING_COOKIE = /^(_ga.*|_gid|_gat.*|_gcl_.*|_fbp|_fbc|_clck|_clsk)$/;

function save(v: 'granted' | 'denied'): void {
  try {
    localStorage.setItem(CONSENT_KEY, `${v}|${Date.now() + YEAR_MS}`);
  } catch {
    /* modo privado: o cookie abaixo guarda a escolha */
  }
  document.cookie = `${CONSENT_KEY}=${v}; max-age=${YEAR_MS / 1000}; path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
}

/** apaga os cookies de medição no domínio atual e nos domínios-pai */
function clearTrackingCookies(): void {
  const names = document.cookie
    .split('; ')
    .map((c) => c.split('=')[0] ?? '')
    .filter((n) => TRACKING_COOKIE.test(n));
  const labels = location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i <= labels.length - 2; i++) domains.push(`; domain=${labels.slice(i).join('.')}`, `; domain=.${labels.slice(i).join('.')}`);
  for (const n of names) for (const d of domains) document.cookie = `${n}=; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
}

let gtmLoaded = false;
/** Carrega o GTM (que traz GA4, Pixel etc.) já na abertura da página. */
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

function stopTracking(): void {
  const off = 'denied';
  window.gtag?.('consent', 'update', { ad_storage: off, analytics_storage: off, ad_user_data: off, ad_personalization: off });
  window.fbq?.('consent', 'revoke');
  window.clarity?.('consent', false);
  clearTrackingCookies();
}

export function initConsent(): void {
  const banner = $('[data-consent]');
  const state = consentState();
  // Recusou antes: as tags nem são carregadas. Senão, rastreia desde a primeira visita.
  if (state === 'denied') clearTrackingCookies();
  else loadGtm();
  if (!banner || state) return;
  setTimeout(() => (banner.hidden = false), 1200);
  const decide = (v: 'granted' | 'denied') => {
    save(v);
    banner.hidden = true;
    if (v === 'denied') {
      window.__scDenied = true;
      stopTracking();
    }
  };
  $('[data-consent-accept]', banner)?.addEventListener('click', () => decide('granted'));
  $('[data-consent-reject]', banner)?.addEventListener('click', () => decide('denied'));
}
