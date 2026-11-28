import { FAQ } from './copy.js';
import { LIVE } from './siteContent.js';
export const DEFAULTS = {
  heroTitle: 'Sleep architecture, supported.',
  heroSub: 'Circaden is a nightly formula of Magnesium Bisglycinate, L-Theanine and Melatonin.',
  productName: 'Circaden',
  productTag: 'Sleep Architecture & Recovery Formula',
  productIntro: 'A nightly formula built around three named ingredients, each with a defined role.',
  price: 'Price to be confirmed',
  facts: [
    ['Magnesium Bisglycinate', '1,000 mg', 'elemental Magnesium 110 mg'],
    ['L-Theanine', '200 mg', ''],
    ['Melatonin', '2 mg', ''],
  ],
  ingredients: [
    ['Magnesium Bisglycinate', 'A gentle, well-tolerated form of magnesium that supports normal muscle and nervous system function while contributing to relaxation.'],
    ['L-Theanine', 'An amino acid known for its role in promoting relaxation and supporting a calm state of mind.'],
    ['Melatonin', 'A hormone naturally produced by the body that helps regulate the sleep-wake cycle.'],
  ],
  faq: FAQ,
  pending: ['Independent third-party laboratory testing','Heavy metal testing','Microbiological testing','Certificate of Analysis (COA)','Relevant quality certifications'],
};
const KEY = 'ny-cms-v1';
export function load() {
  try { return { ...DEFAULTS, ...LIVE.product, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULTS, ...LIVE.product }; }
}
export function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }
export function reset() { localStorage.removeItem(KEY); }
