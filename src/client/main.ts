/**
 * Script do site (módulo, carregado com defer implícito).
 * Cada recurso só é ativado se o elemento existir na página.
 */
import { initCompare } from './compare.ts';
import {
  initNav,
  initReveal,
  initServicePreview,
  initLightbox,
  initFilter,
  initMap,
  initLeadForm,
  initTracking,
} from './ui.ts';
import { initConsent } from './consent.ts';
import { captureAttribution } from './util.ts';

(window as Window & { __sc?: boolean }).__sc = true;
captureAttribution();
initNav();
initCompare();
initReveal();
initServicePreview();
initLightbox();
initFilter();
initMap();
initLeadForm();
initTracking();
initConsent();
