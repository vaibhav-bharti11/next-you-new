import { FAQ } from './copy.js';
import { LIVE } from './siteContent.js';
export const DEFAULTS = {
  heroTitle: 'Two ingredients. One considered formula. Better nights.',
  heroSub: 'Magnesium Bisglycinate and L-Theanine, thoughtfully brought together.',
  productName: 'Circaden',
  productTag: 'Sleep Architecture & Recovery Formula',
  productIntro: 'A nightly formula built around two named ingredients, each with a defined role.',
  price: 'Price to be confirmed',
  facts: [
    ['Magnesium Bisglycinate', '1,000 mg', 'elemental Magnesium 110 mg'],
    ['L-Theanine', '200 mg', ''],
  ],
  ingredients: [
    ['Magnesium Bisglycinate', 'A gentle, well-tolerated form of magnesium that supports normal muscle and nervous system function while contributing to relaxation.'],
    ['L-Theanine', 'An amino acid known for its role in promoting relaxation and supporting a calm state of mind.'],
  ],
  faq: FAQ,
  pending: ['Independent third-party laboratory testing','Heavy metal testing','Microbiological testing','Certificate of Analysis (COA)','Relevant quality certifications'],
};
const KEY = 'ny-cms-v1';
export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULTS, ...LIVE.product, ...saved, ...(LIVE.product.catalog || {}) };
  } catch { return { ...DEFAULTS, ...LIVE.product, ...(LIVE.product.catalog || {}) }; }
}
export function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }
export function reset() { localStorage.removeItem(KEY); }
