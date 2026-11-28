// Single home for every editable piece of site copy. The admin edits a JSON document
// (store_content.data.site); applySite() swaps it into these live objects.
import { INFO, LEGAL, QUALITY, STORY, FAQ } from './copy.js';
import { articles } from './ed-data.js';

export const NAV = [['Shop', '/products'], ['Science', '/science'], ['Learn', '/journal'], ['Quality', '/quality'], ['Contact', '/contact']];
export const FOOTER = {
  tagline: 'Read the Journal',
  taglineSub: 'Sleep, magnesium and evening routines, written plainly.',
  notice: 'Food supplement. Not for medicinal use. Not a substitute for a varied diet. Keep out of reach of children.',
  cols: [
    ['Products', [['All products', '/products'], ['Circaden', '/products/circaden']]],
    ['About', [['Story', '/story'], ['Science', '/science'], ['Journal', '/journal'], ['Quality', '/quality']]],
    ['Help', [['Questions', '/faq'], ['Shipping', '/shipping'], ['Returns', '/returns'], ['Track order', '/track-order'], ['My account', '/account'], ['Contact', '/contact']]],
    ['Legal', [['Terms + Conditions', '/terms-conditions'], ['Privacy Policy', '/privacy-policy'], ['Accessibility', '/accessibility']]],
  ],
};
export const PRODUCT = {
  heroTitle: 'Sleep architecture, supported.',
  heroSub: 'Circaden is a nightly formula of Magnesium Bisglycinate, L-Theanine and Melatonin.',
  productName: 'Circaden',
  productTag: 'Sleep Architecture & Recovery Formula',
  productIntro: 'A nightly formula built around three named ingredients, each with a defined role.',
  price: 'Price to be confirmed',
  ingredients: [
    ['Magnesium Bisglycinate', 'A gentle, well-tolerated form of magnesium that supports normal muscle and nervous system function while contributing to relaxation.'],
    ['L-Theanine', 'An amino acid known for its role in promoting relaxation and supporting a calm state of mind.'],
    ['Melatonin', 'A hormone naturally produced by the body that helps regulate the sleep-wake cycle.'],
  ],
};
export const HOME = {
  heroTitle: 'Three ingredients. One thoughtful sleep formula.',
  heroSub: 'Magnesium Bisglycinate, L\u2011Theanine and Melatonin in one nightly serving.',
  stripTitle: 'Circaden, per serving.',
  formulaTag: 'FORMULA',
  formulaTitle: 'What is in each serving.',
  shopTitle: 'Meet Circaden.',
  shopIntro: 'A nightly formula built around three named ingredients, each with a defined role.',
  shopTag: 'Sleep Architecture & Recovery',
  discTitle: 'How each ingredient fits the evening.',
  discText: 'Each ingredient has a defined role in the formula. Magnesium Bisglycinate, L-Theanine and Melatonin, explained one by one in the Journal, with sources.',
  evTitle: 'An evening, set aside.',
  evCap1: 'Wind down',
  evCap2: 'Low light',
  evNote: '',
  duoTag: 'The formula',
  duoTitle: 'Magnesium Bisglycinate, L-Theanine and Melatonin.',
  duoText: 'Each 2-capsule serving contains Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg), L-Theanine 200 mg and Melatonin 2 mg. Follow the directions and warnings on the label.',
  ugcTitle: 'An evening, in pictures.',
  qualityText: 'How to read the Circaden label, and how we share quality documents, explained plainly.',
  closeTitle: 'Circaden, every night.',
  closeText: 'Two capsules per serving.',
};
// The live objects the storefront reads.
export const LIVE = { home: HOME, product: PRODUCT, nav: NAV, footer: FOOTER, info: INFO, legal: LEGAL, quality: QUALITY, story: STORY, faq: FAQ, articles };
const clone = (v) => JSON.parse(JSON.stringify(v));
export const DEFAULTS = clone(LIVE);
const listeners = new Set();
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

function replace(target, next) {
  if (Array.isArray(target)) { target.splice(0, target.length, ...next); return; }
  for (const k of Object.keys(target)) delete target[k];
  Object.assign(target, next);
}
// saved: the `site` object from the CMS. Missing sections keep the built-in copy.
export function applySite(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  for (const key of Object.keys(LIVE)) {
    const v = s[key] !== undefined ? s[key] : DEFAULTS[key];
    if (Array.isArray(LIVE[key]) !== Array.isArray(v)) continue;
    replace(LIVE[key], clone(v));
  }
  listeners.forEach((f) => f());
}
export const mergedForEditor = (saved) => {
  const out = {};
  for (const key of Object.keys(DEFAULTS)) out[key] = saved && saved[key] !== undefined ? clone(saved[key]) : clone(DEFAULTS[key]);
  return out;
};
const inr = (paise) => '\u20b9' + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export async function loadSite() {
  const base = import.meta.env.VITE_SUPABASE_URL;
  if (import.meta.env.VITE_CMS_CONTENT !== '1' || !base) return false;
  try {
    const r = await fetch(base + '/functions/v1/store-api/content', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } });
    if (!r.ok) return false;
    const j = await r.json();
    applySite(j.content && j.content.site);
    try {
      const pr = await fetch(base + '/functions/v1/store-api/products', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } });
      const list = pr.ok ? (await pr.json()).products || [] : [];
      const p = list.find((x) => x.slug === 'circaden') || list[0];
      if (p && p.price_paise > 0) {
        PRODUCT.price = inr(p.price_paise);
        PRODUCT.compareAt = p.on_sale ? inr(p.regular_price_paise) : '';
        PRODUCT.saleEnds = p.on_sale && p.sale_ends_at ? p.sale_ends_at : '';
        listeners.forEach((f) => f());
      }
    } catch { /* keep text price */ }
    return true;
  } catch { return false; }
}
