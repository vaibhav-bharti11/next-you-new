import fs from 'fs';
import { DEFAULTS } from '../src/native/content.js';
const base = fs.readFileSync('dist/index.html', 'utf8');
const R = {
  '/': ['NextYou Circaden | Sleep and recovery formula', 'Circaden is a nightly formula of Magnesium Bisglycinate and L-Theanine, 60 veg capsules.', 'Sleep architecture, supported.', 'Circaden combines Magnesium Bisglycinate and L-Theanine. Per 2-capsule serving: Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg) and L-Theanine 200 mg.'],
  '/products/circaden': ['Circaden | NextYou sleep and recovery formula', 'Circaden combines Magnesium Bisglycinate and L-Theanine per 2-capsule serving. 60 veg capsules.', 'Circaden', 'Sleep Architecture & Recovery Formula. 60 veg capsules. Price to be confirmed.'],
  '/products': ['Shop | NextYou Circaden', 'Circaden is the NextYou formula with Magnesium Bisglycinate and L-Theanine.', 'Circaden.', 'A considered formula with Magnesium Bisglycinate and L-Theanine.'],
  '/science': ['Science | NextYou Circaden', 'The ingredients in Circaden and the amounts per 2-capsule serving.', 'Science.', 'Magnesium Bisglycinate 1,000 mg and L-Theanine 200 mg per 2-capsule serving.'],
  '/faq': ['Help | NextYou Circaden', 'Answers about Circaden, delivery, returns and quality.', 'Need help? Start here.', 'Answers about Circaden ingredients, serving amounts, delivery and returns.'],
  '/quality': ['Quality | NextYou Circaden', 'How to read the Circaden label and how NextYou presents quality documents.', 'Quality, explained plainly.', 'How to read the label and how we present documents.'],
  '/contact': ['Contact | NextYou', 'Write to NextYou with questions about Circaden, an order or your privacy.', 'Write to us.', 'Questions about Circaden, an order or your privacy.'],
  '/terms-conditions': ['Terms and conditions | NextYou', 'The terms that apply when you use the NextYou website and buy Circaden.', 'Terms and conditions.', 'The terms for using the site and placing an order.'],
  '/privacy-policy': ['Privacy policy | NextYou', 'What NextYou collects, why, and the choices you have.', 'Privacy policy.', 'What we collect, why, and your choices.'],
  '/accessibility': ['Accessibility | NextYou', 'How the NextYou website supports readers with different needs.', 'Accessibility.', 'How we build for everyone.'],
  '/journal': ['Journal | NextYou Circaden', 'Notes on evening rituals, the Circaden formulation, and how to read product information with care.', 'Journal.', 'Stories for a more considered everyday.'],
  '/story': ['Our story | NextYou', 'NextYou starts with a simple idea: small, repeatable choices make better evenings.', 'Better nights, written plainly.', 'Our story.'],
  '/shipping': ['Delivery | NextYou', 'How delivery works for Circaden across India: dispatch, timing, cost and tracking.', 'Delivery, from our door to yours.', 'How delivery works.'],
  '/returns': ['Returns | NextYou', 'Returns and refunds for Circaden orders.', 'If something is not right, we will fix it.', 'Returns and refunds.'],
  '/track-order': ['Order tracking | NextYou', 'The five steps every NextYou order moves through, and what to do if tracking looks stuck.', 'Follow your order, step by step.', 'Order status explained.'],
  '/account': ['Account | NextYou', 'What a NextYou account keeps for you: orders, saved details and your bag.', 'Your account, kept simple.', 'Orders, saved details and your bag.'],
  '/journal/the-evening-transition': ['The hour before bed is a handover | NextYou Journal', 'A simple way to close the day and ease into the evening.', 'The hour before bed is a handover.', 'Journal article.'],
  '/journal/inside-circaden': ['Two ingredients, one nightly serving | NextYou Journal', 'What magnesium bisglycinate and L-theanine are, with sources.', 'Two ingredients, one nightly serving.', 'Journal article.'],
  '/journal/understanding-transparency': ['How to read a supplement label | NextYou Journal', 'The parts of a supplement label worth reading slowly, with sources.', 'How to read a supplement label.', 'Journal article.'],
  '/journal/meet-your-body-clock': ['Meet your body clock | NextYou Journal', 'Why the rhythm of a day matters, and where light fits into the picture.', 'Meet your body clock.', 'Journal article.'],
};
const LD = {
  '/': [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'NextYou' }, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'NextYou' }],
  '/products/circaden': [{ '@context': 'https://schema.org', '@type': 'Product', name: 'Circaden', brand: { '@type': 'Brand', name: 'NextYou' }, description: 'Sleep Architecture & Recovery Formula, 60 veg capsules. Per 2-capsule serving: Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg), L-Theanine 200 mg.' }],
};
LD['/faq'] = [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: (DEFAULTS.faq || []).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
for (const [path, [t, d, h, p]] of Object.entries(R)) {
  let html = base.replace(/<title>.*?<\/title>/, `<title>${esc(t)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(d)}"><link rel="canonical" href="${path}"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}"><meta property="og:type" content="website"><meta property="og:site_name" content="NextYou">`);
  html = html.replace(/<noscript>.*?<\/noscript>/, `<noscript><main><h1>${esc(h)}</h1><p>${esc(p)}</p></main></noscript>`);
  if (LD[path]) html = html.replace('</head>', LD[path].map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('') + '</head>');
  const dir = 'dist' + (path === '/' ? '' : path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + '/index.html', html);
}
console.log('prerendered', Object.keys(R).length);
