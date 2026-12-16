// Single home for every editable piece of site copy. The admin edits a JSON document
// (store_content.data.site); applySite() swaps it into these live objects.
import { INFO, LEGAL, QUALITY, STORY, FAQ } from './copy.js';
import { articles } from './ed-data.js';

export const NAV = [['Shop', '/products'], ['Science', '/science'], ['Learn', '/journal'], ['Quality', '/quality'], ['Contact', '/contact']];
export const FOOTER = {
  tagline: 'Read the Journal',
  taglineSub: 'Thoughtful notes on rest, magnesium and evening routines.',
  notice: 'Food supplement. Not for medicinal use. Not a substitute for a varied diet. Keep out of reach of children.',
  cols: [
    ['Products', [['All products', '/products'], ['Circaden', '/products/circaden']]],
    ['About', [['Story', '/story'], ['Science', '/science'], ['Journal', '/journal'], ['Quality', '/quality']]],
    ['Help', [['Questions', '/faq'], ['Shipping', '/shipping'], ['Returns', '/returns'], ['Track order', '/track-order'], ['My account', '/account'], ['Contact', '/contact']]],
    ['Legal', [['Terms + Conditions', '/terms-conditions'], ['Privacy Policy', '/privacy-policy'], ['Accessibility', '/accessibility']]],
  ],
};
export const PRODUCT = {
  id: null,
  price_paise: 99900,
  productName: 'Circaden',
  productTag: 'Sleep Architecture & Recovery Formula',
  productIntro: 'A nightly formula built around two named ingredients, each with a defined role.',
  price: '\u20b9999',
  ready: false,
  facts: [['Magnesium Bisglycinate', '1,000 mg', 'elemental Magnesium 110 mg'], ['L-Theanine', '200 mg', '']],
};
export const HOME = {
  heroTitle: 'Two ingredients. Zero melatonin. Better nights.',
  heroSub: 'Magnesium Bisglycinate and L-Theanine, thoughtfully brought together.',
  stripTitle: 'Circaden, per serving.',
  formulaTag: 'FORMULA',
  formulaTitle: 'What is in each serving.',
  shopTitle: 'A considered formula.',
  shopIntro: 'A nightly formula built around two named ingredients, each with a defined role.',
  shopTag: 'Sleep Architecture & Recovery',
  discTitle: 'A quieter way to learn about sleep.',
  discText: 'Thoughtful notes on rest, routines and the science behind a calmer evening.',
  evTitle: '',
  evCap1: 'Wind down',
  evCap2: 'Low light',
  evNote: '',
  duoTag: 'The formula',
  duoTitle: '',
  duoText: '',
  ugcTitle: 'An evening, in pictures.',
  qualityText: 'How to read the Circaden label and a laboratory report, explained plainly.',
  closeTitle: 'Circaden, every night.',
  closeText: 'Two capsules per serving.',
};
export const SCIENCE = {lead:'Circaden brings together two named ingredients. Here is what each one is, what published research says, and where that research stops.',sections:[{heading:'Magnesium Bisglycinate',rows:[{title:'What it is',body:'Magnesium bound to two molecules of the amino acid glycine. Each serving carries 1,000 mg of Magnesium Bisglycinate, which contains 110 mg of elemental magnesium.'},{title:'Forms differ',body:'Magnesium supplements come in many forms. The NIH Office of Dietary Supplements notes that forms which dissolve well in liquid are absorbed more completely than less soluble ones.'},{title:'Limits to know',body:'High doses of magnesium from supplements can cause diarrhea, nausea and abdominal cramping. If you take regular medicine or have a medical condition, ask a pharmacist or doctor before use.'}]},{heading:'L-Theanine',rows:[{title:'What it is',body:'An amino acid found naturally in tea leaves. Each serving carries 200 mg.'},{title:'What the research found',body:'A 2025 systematic review pooled randomised trials of L-theanine and found small improvements in some self-reported sleep measures. Few studies tested L-theanine on its own; more research is needed.'},{title:'Limits to know',body:'Most sleep outcomes in these trials were self-reported. Results from studies that measured sleep could not be pooled consistently.'}]},{heading:'What this research does and does not tell you',rows:[{title:'Ingredient research, not product research',body:'Studies look at ingredients on their own, at doses that differ from person to person and trial to trial. Ingredient research does not establish how Circaden itself will work for any individual.'},{title:'Food supplement',body:'Circaden is a food supplement, not a medicine. It does not replace a varied diet and is not meant to diagnose, treat or prevent any condition. Keep it out of reach of children and follow the label.'}]}],sourcesHeading:'Sources',sources:[{title:'NIH Office of Dietary Supplements: Magnesium, fact sheet for health professionals',url:'https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/'},{title:'The effects of L-theanine consumption on sleep outcomes: a systematic review and meta-analysis (Sleep Medicine Reviews, 2025)',url:'https://pubmed.ncbi.nlm.nih.gov/40056718/'},{title:'Effects of tea or L-theanine, with or without caffeine, on cognition, sleep and mood: systematic review and meta-analysis (Nutrition Reviews, 2025)',url:'https://academic.oup.com/nutritionreviews/article/83/10/1873/8123998'}],after:'Want the practical side, or longer reading?',afterLinks:[{title:'Circaden basics',url:'/basics'},{title:'Journal',url:'/journal'}]};
export const BASICS = {lead:'A practical guide to Circaden: what a serving is, how to use it, and who should ask a professional first.',sections:[{heading:'What is in a serving',rows:[{title:'One product',body:'Circaden is a food supplement in capsule form, made with Magnesium Bisglycinate and L-Theanine.'},{title:'One serving',body:'A serving is two capsules. Each serving contains Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg) and L-Theanine 200 mg.'},{title:'Reading the amounts',body:'The 1,000 mg is the weight of Magnesium Bisglycinate. The 110 mg is the elemental magnesium it contains.'}]},{heading:'Using it',rows:[{title:'Follow the label',body:'The label carries the directions and warnings. Take the serving it states and do not exceed it.'},{title:'Make it a fixed part of the evening',body:'A supplement sits alongside a steady routine: similar times, dimmer light and screens put away.'}]},{heading:'Before you start',rows:[{title:'Check with a professional first if',body:'You are pregnant or breastfeeding, take regular medicine, or have a medical condition.'},{title:'Not a replacement for',body:'A varied diet, or a visit to a doctor if sleep problems last a long time.'},{title:'Keep safe',body:'Keep Circaden out of reach of children.'}]},{heading:'Where to go next',rows:[{title:'The research',body:'The Science page explains each ingredient, what published research says and where that research stops.'},{title:'Reading product documents',body:'The Quality page explains how to read a product document.'},{title:'Still unsure',body:'Write to us from the Contact page and we will answer plainly.'}]}],sourcesHeading:'',sources:[],after:'Looking for the ingredient research?',afterLinks:[{title:'Read the Science page',url:'/science'}]};

// Every fixed label, button, link, caption and meta description that is not part of a larger document above.
export const UI = {
  header: { logo: 'nextyou', skipLink: 'Skip to content', shopButton: 'Shop Circaden', shopButtonLink: '/products/circaden', loginLabel: 'Log in', accountLabel: 'My account', bagLabel: 'Bag', menuOpenLabel: 'Open menu', menuCloseLabel: 'Close menu' },
  learnMenu: { items: [{ title: 'Circaden basics', text: 'What is in it and how it is taken.', link: '/basics', image: '/ed-capsule.jpg' }, { title: 'The evening transition', text: 'A slower way into the night.', link: '/journal/the-evening-transition', image: '/ed-bedside.jpg' }], featuredHeading: 'FEATURED ARTICLES', featured: [{ title: 'Inside Circaden', text: 'Two ingredients, named plainly.', link: '/journal/inside-circaden', image: '/assets/circaden-open-box.png' }, { title: 'Understanding transparency', text: 'How to read a product document.', link: '/journal/understanding-transparency', image: '/ed-window.jpg' }], allLabel: 'All articles', allLink: '/journal' },
  bag: { title: 'Your bag', close: 'Close', empty: 'Your bag is empty.', each: 'each', servingLine: 'Two-capsule serving', note: 'Payments are processed securely by Razorpay.', checkout: 'Pay securely' },
  footer: { mark: 'nextyou', lineStart: 'A thoughtful formula', lineMid1: 'with magnesium,', lineMid2: 'and', lineEnd: 'L-Theanine.', journalLink: '/journal', copyright: '\u00a9 2026 NextYou', band: 'nextyou' },
  home: {
    heroButton: 'Shop Circaden', heroButtonLink: '/products/circaden', chipName: 'Circaden', chipSub: 'Two-capsule serving', chipButton: 'Shop Now',
    facts: [['2 capsules', 'Serving size', ''], ['1,000 mg', 'Magnesium Bisglycinate', 'elemental Magnesium 110 mg'], ['200 mg', 'L-Theanine', '']],
    formulaButton: 'Shop Circaden', formulaStatLabel: 'capsules per serving', formulaStatValue: '2', pauseLabel: 'Pause video', playLabel: 'Play video',
    callouts: [['MAGNESIUM BISGLYCINATE', '1,000 mg per serving (elemental Magnesium 110 mg)'], ['L-THEANINE', '200 mg per serving']],
    shopLink: 'Shop Circaden', shopCardSub: 'Two-capsule serving', shopCardButton: 'Shop Now',
    discoverLabel: 'Discover', discoverCrumb: 'LEARN', discoverCrumbTitle: 'The science behind better sleep', discoverLink: '/products/circaden#formula',
    plates: [['Magnesium Bisglycinate', '1,000 mg', 'elemental Magnesium 110 mg'], ['L-Theanine', '200 mg', '']], duoButton: 'See Circaden',
    ugcCaption: 'Two capsules per serving.', qualityBadge: '[ Quality ]', qualityButton: 'Read More', qualityLink: '/quality', closeButton: 'Shop Now',
  },
  shop: { titleLine1: 'Circaden.', titleLine2: 'One nightly formula.', cardTag: 'Sleep + Recovery', cardName: 'Circaden', cardText: 'Magnesium Bisglycinate and L-Theanine. Two capsules per serving.', cardButton: 'Learn more', cardLink: '/products/circaden', dragHint: 'Drag or swipe to turn the bottle', photoCaption: 'Read how Circaden is taken.' },
  science: { title: 'Science.', formulaHeading: 'Formula', discs: [['Magnesium Bisglycinate', '1,000 mg'], ['L-Theanine', '200 mg']], servingHeading: 'Per 2-capsule serving', servingText: 'Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg) and L-Theanine 200 mg.', labelHeading: 'Read the label', labelText: 'Read the label for directions and warnings.', sourcesFallback: 'Sources' },
  basics: { title: 'Circaden basics.' },
  journal: { title: 'Journal', categories: ['All', 'Rituals', 'Formulation', 'Quality'], topicsLabel: 'Topics', backLabel: 'All stories', byline: 'Written by NextYou Editorial', contentsLabel: 'Contents', sourcesHeading: 'Sources', exploreButton: 'Explore Circaden', exploreLink: '/products/circaden', qualityLinkLabel: 'Read about quality and testing', qualityLink: '/quality' },
  info: { contactLabel: 'Contact us', contactLink: '/contact' },
  story: { tag: 'Our story', title: 'Better nights, written plainly.', intro: 'NextYou starts with a simple idea: small, repeatable choices make better evenings. Circaden is our first product, built for the hour before bed.', primaryButton: 'Meet Circaden', primaryLink: '/products/circaden', link2Label: 'Explore the formulation', link2: '/science', link3Label: 'Read the journal', link3: '/journal' },
  legal: { tagLegal: 'Legal', tagAccess: 'Accessibility', descriptionSuffix: 'for the NextYou Circaden website.', links: [['/terms-conditions', 'Terms'], ['/privacy-policy', 'Privacy'], ['/accessibility', 'Accessibility'], ['/contact', 'Contact']] },
  quality: { tag: 'Quality', links: [['/journal/understanding-transparency', 'How to read a supplement label'], ['/faq', 'Help']] },
  contact: { tag: 'Contact', title: 'Write to us.', intro: 'Questions about Circaden, an order or your privacy: write to us and include the product name if it helps.', nameLabel: 'Full name', emailLabel: 'Email', subjectLabel: 'Subject', subjectPlaceholder: 'Select a subject', subjects: ['Product or ingredient question', 'Delivery question', 'Returns question', 'Account or privacy question', 'Something else'], messageLabel: 'Message', messagePlaceholder: 'What would you like to ask?', send: 'Send', thanks: 'Thank you. We have your message and will reply by email.' },
  faq: { title: 'Need help? Start here.', searchLabel: 'Search questions', searchPlaceholder: 'Search questions', browseHeading: 'Browse by topic', topics: [['The product', 'What is in Circaden and how a serving works.', '/products/circaden'], ['Ingredients', 'Two named ingredients, one by one.', '/journal/inside-circaden'], ['Delivery', 'Shipping and tracking.', '/shipping'], ['Returns', 'Returns and refunds.', '/returns'], ['Quality', 'Documents and testing.', '/quality'], ['Your account', 'Bag, orders and privacy.', '/account']], commonHeading: 'Common questions', none: 'Nothing matches that search. Try a shorter word, or write to us from the contact page.', contactButton: 'Contact us', contactLink: '/contact', productLabel: 'Circaden', productLink: '/products/circaden' },
  account: { messages: {invalidCredential: 'That email and password do not match.', emailInUse: 'An account with this email already exists. Try signing in.', weakPassword: 'Choose a password with at least 8 characters.', invalidEmail: 'Enter a valid email address.', tooMany: 'Too many attempts. Wait a few minutes and try again.', network: 'No connection. Check your network and try again.', signInFailed: 'Could not sign you in. Please try again.', enterEmail: 'Enter your email above first, then choose reset.', resetSent: 'If an account exists for that email, a reset link is on its way.', signedOut: 'You are signed out.', detailsSaved: 'Details saved.', productMissing: 'That product could not be found.', loadFailed: 'Could not load the current products. Please try again.', generic: 'Something went wrong', addedPrefix: 'Added to your bag: ', nothingAdded: 'Nothing could be added. ', unavailablePrefix: 'No longer available: ', bagNote: 'This only fills your bag. Checkout is not active and no order is placed.', labelPlaceholder: 'Home, Work'}, tag: 'Account', title: 'Your account, kept simple.', intro: 'Keep your contact details in one place. Your orders appear here.', emailLabel: 'Email', passwordLabel: 'Password', signInButton: 'Sign in', createButton: 'Create account', haveAccount: 'I already have an account', createLink: 'Create an account', forgot: 'Forgot password', tabs: ['Order history', 'Addresses', 'Wishlist', 'Details'], ordersEmpty: 'You have not placed an order yet. Orders you place will appear here with their date, items, total and status.', addressesEmpty: 'You have no saved addresses yet.', addAddress: 'Add an address', wishlistEmpty: 'Your wishlist is empty. Save Circaden from its product page and it will be kept here.', buyAgain: 'Buy again', saveDetails: 'Save details', signOut: 'Sign out', privacyLabel: 'Privacy policy', privacyLink: '/privacy-policy', contactLabel: 'Contact us', contactLink: '/contact' },
  pdp: { brandChip: 'NextYou', unavailableButton: 'Add to bag', wishlistLink: 'Save to wishlist', previewNote: 'Secure checkout powered by Razorpay.', formulaHeading: 'Formula', formulaSub: 'Per 2-capsule serving', directionsHeading: 'Directions', directionsText: 'Serving size: 2 capsules. Read the final label for directions and warnings.', questionsHeading: 'Questions', allQuestionsLabel: 'View all questions', packHeading: 'Inside the pack.', turnHeading: 'Turn it over.', turnText: 'Drag, swipe or hover to rotate the bottle. The front, side and back panels all carry the supplied label content.', servingLine: 'Serving size: 2 capsules.', glanceLabel: 'Circaden at a glance', glance: [['Two named ingredients', 'Magnesium Bisglycinate and L-Theanine, listed plainly on the label.'], ['Two capsules', 'One nightly serving.'], ['Read the label', 'How to read a supplement label and a laboratory report, explained on the']], glanceLinkLabel: 'Quality page', glanceLink: '/quality' },
};
export const SEO = {
  home: { title: 'NextYou Circaden | Sleep and recovery formula', description: 'Circaden combines Magnesium Bisglycinate and L-Theanine in a two-capsule serving.' },
  product: { title: 'Circaden | NextYou sleep and recovery formula', description: 'Circaden: Magnesium Bisglycinate and L-Theanine in a two-capsule serving.' },
  shop: { title: 'Shop | NextYou Circaden', description: 'Circaden is the NextYou formula with Magnesium Bisglycinate and L-Theanine.' },
  science: { title: 'Science | NextYou Circaden', description: 'What each Circaden ingredient is, what the research says, and where the evidence stops.' },
  basics: { title: 'Circaden basics | NextYou Circaden', description: 'A practical guide to Circaden: what a serving is, how to use it, and who should check first.' },
  journal: { title: 'Journal | NextYou Circaden', description: 'Notes on evening rituals, the Circaden formulation, and how to read product information with care.' },
  story: { title: 'Our story | NextYou', description: 'NextYou starts with a simple idea: make room for considered choices that can fit into real life.' },
  contact: { title: 'Contact | NextYou', description: 'Write to NextYou.' },
  faq: { title: 'Help | NextYou Circaden', description: 'Answers about Circaden, delivery, returns and quality.' },
  quality: { title: 'Quality | NextYou Circaden', description: 'How to read the Circaden label and how NextYou presents quality documents.' },
  account: { title: 'Your account | NextYou', description: 'Sign in to manage your NextYou details and orders.' },
};
// Image registry: every picture and video file shipped with the site. alt overrides the text description wherever the file appears;
// replacement (a public URL) is shown instead of the file everywhere it appears.
const MEDIA_FILES = [
  ['/box-front.png', 'Circaden box, front'], ['/hero-bottle-d.jpg', 'Home hero poster, desktop'], ['/hero-bottle-m.jpg', 'Home hero poster, mobile'], ['/hero-bottle-d.mp4', 'Home hero video, desktop'], ['/hero-bottle-m.mp4', 'Home hero video, mobile'],
  ['/circaden-ambient-loop.mp4', 'Ambient background loop'], ['/capsule-explainer.mp4', 'Capsule explainer video'], ['/capsule-explainer.jpg', 'Capsule explainer poster'], ['/capsule-sage.jpg', 'Capsule on sage, product page'],
  ['/discover-head.mp4', 'Discover card video'], ['/discover-head.jpg', 'Discover card poster'], ['/evening-room.jpg', 'A softly lit bedside lamp in a dark bedroom'], ['/evening-books.jpg', 'Books and glasses on a bedside table'],
  ['/assets/eve-bedside2.webp', 'A bedside table with a warm lamp and a glass of water at dusk'], ['/assets/eve-capsule1.webp', 'Two capsules on a sage ceramic dish beside a sprig of leaves'], ['/assets/eve-window2.webp', 'A bedroom window at blue hour with a plant on the sill'], ['/hero-scene.jpg', 'The Circaden pack on an oak table in warm light'], ['/assets/eve-bed1.webp', 'An open book and reading glasses on linen bedding'],
  ['/product-navy.jpg', 'Circaden bottle on a stone pedestal'], ['/product-navy.mp4', 'Product video, stone pedestal'],
  ['/ed-capsule.jpg', 'Learn menu: Circaden basics'], ['/ed-bedside.jpg', 'Learn menu: The evening transition'], ['/assets/circaden-open-box.png', 'Learn menu: Inside Circaden'], ['/ed-window.jpg', 'Learn menu: Understanding transparency'],
  ['/sci-minerals.jpg', 'Coarse mineral salt crystals, a glass of water and green sage leaves on pale stone'], ['/basics-evening.jpg', 'A ceramic carafe, a glass of water and a folded linen cloth on a bedside table at dusk'], ['/quality-notebook.jpg', 'A blank notebook, a pen and a jar of water on linen'], ['/story-lake.jpg', 'A misty lake at dusk'],
  ['/jr-corner.jpg', 'A wind-down corner'], ['/jr-leaf.jpg', 'A leaf in close-up'], ['/jr-water.jpg', 'A water pitcher'],
  ['/art-sill.webp', "A glass of water and a folded linen cloth with green leaves on a window sill"], ['/art-moon.webp', "A pale moon seen through a sheer linen curtain at night"], ['/art-bowl.webp', "A white ceramic bowl and a wooden spoon on a pale stone counter"], ['/art-vases.webp', "Two clear glass vases holding green stems on pale stone"], ['/art-vase.webp', "A clear glass vase with green stems on pale stone"], ['/art-deskb2.webp', "An envelope and a fountain pen on a rustic wooden desk beside a sunlit window and a small potted plant"], ['/art-stones2.webp', "A small stack of smooth stones beside a fern frond on a soft sage background"], ['/art-stones.webp', "A stack of smooth stones beside a fern leaf on a sage background"], ['/art-desk.webp', "A writing desk by a window with envelopes, a pen and a potted plant"], ['/art-deskb.webp', "A window desk with a letter, a notebook and a small plant"], ['/art-sillb.webp', "A glass of water and a linen cloth with a sprig of leaves on a window sill"], ['/art-bed.webp', "A neatly made bed with oatmeal linen and a sage blanket in dawn light"], ['/art-parcel.webp', "A kraft paper parcel tied with twine and a sprig of leaves on a wooden table"], ['/art-journal.webp', "An open notebook, a pencil and a cup of herbal tea beside a lamp"], ['/art-journalb.webp', "An open notebook and a cup of tea on a wooden desk beside a lamp"], ['/art-bedb.webp', "A neatly made bed with linen sheets and a sage blanket"], ['/art-bowlb.webp', "A white bowl, a wooden spoon and a linen cloth on pale stone"], ['/art-moonb.webp', "A pale moon behind a sheer curtain at night"],
  ['/pg-shipping.jpg', 'A kraft parcel'], ['/pg-returns.jpg', 'An open box with tissue'], ['/pg-track.jpg', 'An olive tree by a wooden door'], ['/pg-faq.jpg', 'Two armchairs by a window'], ['/pg-contact.jpg', 'A desk by a window'], ['/pg-account.jpg', 'A peg rail on a sage wall'], ['/assets/box.png', "Circaden box, front on a grey backdrop"], ['/assets/circaden-studio-poster.webp', "Circaden bottle on a pale stone block against a navy backdrop"], ['/assets/editorial-evening-books.jpg', "A bedside table with a lamp and a small stack of books"], ['/assets/editorial-evening-lamp.jpg', "A warm bedside lamp glowing in a dark bedroom"], ['/assets/editorial-evening-room.jpg', "A softly lit bedside lamp in a dark bedroom"], ['/assets/editorial-lab-glassware.jpg', "Clear laboratory glassware on a white bench"], ['/assets/editorial-leaf-veins.jpg', "Close view of the veins of a green leaf"], ['/assets/evening-ritual.webp', "A woman sitting on her bed in lamplight, in her evening routine"], ['/evening-ritual.webp', "A woman sitting on her bed in lamplight, in her evening routine (root copy)"], ['/assets/logo.png', "NextYou wordmark, white on dark green"], ['/assets/science-profile.webp', "Stylised glass profile of a calm face with green leaves inside"], ['/logo-white.png', "NextYou wordmark, white"], ['/nextyou-logo-dark.png', "NextYou wordmark, dark green, for light backgrounds"], ['/nextyou-logo-light.png', "NextYou wordmark, white, for dark backgrounds"], ['/assets/bottle.png', "Circaden bottle in its open box"], ['/assets/circaden-label-still.png', "Circaden bottle on a wooden shelf beside plants and folded towels"], ['/favicon.png', "NextYou favicon, the white x mark on dark green"], ['/favicon-32.png', "NextYou favicon at 32 px"]
];
export const PAGEART = {"story": [{"image": "/art-sill.webp", "alt": "A glass of water and a folded linen cloth with green leaves on a window sill", "caption": "The small things at the end of the day."}, {"image": "/art-moon.webp", "alt": "A pale moon seen through a sheer linen curtain at night", "caption": "A quiet room after dark."}], "quality": [{"image": "/art-bowl.webp", "alt": "A white ceramic bowl and a wooden spoon on a pale stone counter", "caption": "Plain tools, plain surfaces."}, {"image": "/art-vases.webp", "alt": "Two clear glass vases holding green stems on pale stone", "caption": "Light, clear and simple."}], "science": [{"image": "/art-vase.webp", "alt": "A clear glass vase with green stems on pale stone", "caption": "Ingredients, read closely."}, {"image": "/art-stones.webp", "alt": "A stack of smooth stones beside a fern leaf on a sage background", "caption": "Balance, in small amounts."}], "faq": [{"image": "/art-desk.webp", "alt": "A writing desk by a window with envelopes, a pen and a potted plant", "caption": "Ask us anything."}], "contact": [{"image": "/art-deskb2.webp", "alt": "An envelope and a fountain pen on a rustic wooden desk beside a sunlit window and a small potted plant", "caption": ""}], "shipping": [{"image": "/art-sillb.webp", "alt": "A glass of water and a linen cloth with a sprig of leaves on a window sill", "caption": "Plan your evening ahead."}], "returns": [{"image": "/art-bed.webp", "alt": "A neatly made bed with oatmeal linen and a sage blanket in dawn light", "caption": "A rested morning."}], "track": [{"image": "/art-parcel.webp", "alt": "A kraft paper parcel tied with twine and a sprig of leaves on a wooden table", "caption": "Your order, on its way."}], "account": [{"image": "/art-stones2.webp", "alt": "A small stack of smooth stones beside a fern frond on a soft sage background", "caption": ""}], "journal": [{"image": "/art-journalb.webp", "alt": "An open notebook and a cup of tea on a wooden desk beside a lamp", "caption": "Notes for the evening."}, {"image": "/art-bedb.webp", "alt": "A neatly made bed with linen sheets and a sage blanket", "caption": "Rest, set up well."}, {"image": "/art-sill.webp", "alt": "A clear glass of water and a folded linen cloth on a sunlit windowsill", "caption": "Plain, and easy to see through."}], "basics": [{"image": "/art-bowlb.webp", "alt": "A white bowl, a wooden spoon and a linen cloth on pale stone", "caption": "Start simple."}, {"image": "/art-moonb.webp", "alt": "A pale moon behind a sheer curtain at night", "caption": "Wind down, then sleep."}]};
export const MEDIA = { items: MEDIA_FILES.map(([file, alt]) => ({ file, alt, replacement: '' })) };

// The live objects the storefront reads.
export const LIVE = { home: HOME, product: PRODUCT, nav: NAV, footer: FOOTER, info: INFO, legal: LEGAL, quality: QUALITY, story: STORY, faq: FAQ, articles, science: SCIENCE, basics: BASICS, ui: UI, seo: SEO, media: MEDIA, pageart: PAGEART };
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
// Media: the registry always lists every shipped file; saved alt/replacement are laid over it, extra saved items are kept.
const mediaMerge = (saved) => {
  const base = clone(DEFAULTS.media.items), by = new Map(base.map((i) => [i.file, i]));
  for (const i of (saved && Array.isArray(saved.items) ? saved.items : [])) { if (!i || !i.file) continue; if (by.has(i.file)) Object.assign(by.get(i.file), { alt: i.alt != null ? i.alt : by.get(i.file).alt, replacement: i.replacement || '' }); else { by.set(i.file, { file: i.file, alt: i.alt || '', replacement: i.replacement || '' }); base.push(by.get(i.file)); } }
  return { items: base };
};
const deepFill = (def, v) => {
  if (v === undefined) return clone(def);
  if (def && v && typeof def === 'object' && typeof v === 'object' && !Array.isArray(def) && !Array.isArray(v)) {
    const o = {}; for (const k of new Set([...Object.keys(def), ...Object.keys(v)])) o[k] = deepFill(def[k], v[k]); return o;
  }
  return clone(v);
};
const scrubProductCopy = (value, key = '') => {
  if (typeof value === 'string') {
    if (key === 'heroTitle' && value === 'Two ingredients. Zero melatonin. Better nights.') return value;
    return /melatonin/i.test(value) ? '' : value;
  }
  if (Array.isArray(value)) return value.filter((item) => !/melatonin/i.test(JSON.stringify(item))).map((item) => scrubProductCopy(item));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubProductCopy(v, k)]));
  return value;
};
export function applySite(saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  for (const key of Object.keys(LIVE)) {
    const raw = ['ui', 'seo', 'media'].includes(key) ? (key === 'media' ? mediaMerge(s[key]) : deepFill(DEFAULTS[key], s[key])) : (s[key] !== undefined ? s[key] : DEFAULTS[key]);
    const v = key === 'media' ? raw : scrubProductCopy(raw);
    if (Array.isArray(LIVE[key]) !== Array.isArray(v)) continue;
    replace(LIVE[key], clone(v));
  }
  listeners.forEach((f) => f());
  applyMedia();
}
export const mergedForEditor = (saved) => {
  const out = {};
  for (const key of Object.keys(DEFAULTS)) out[key] = ['ui', 'seo'].includes(key) ? deepFill(DEFAULTS[key], saved && saved[key]) : key === 'media' ? mediaMerge(saved && saved[key]) : saved && saved[key] !== undefined ? clone(saved[key]) : clone(DEFAULTS[key]);
  return out;
};
const inr = (paise) => '\u20b9' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 });
export async function loadSite() {
  const base = import.meta.env.VITE_SUPABASE_URL;
  if (import.meta.env.VITE_CMS_CONTENT !== '1' || !base) { PRODUCT.ready = true; return false; }
  const prP = fetch(base + '/functions/v1/store-api/products', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } });
  try {
    const r = await fetch(base + '/functions/v1/store-api/content', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } });
    if (!r.ok) { PRODUCT.ready = true; listeners.forEach((f) => f()); return false; }
    const j = await r.json();
    applySite(j.content && j.content.site);
    try {
      const pr = await prP;
      const list = pr.ok ? (await pr.json()).products || [] : [];
      const p = list.find((x) => x.slug === 'circaden') || list[0];
      if (p && p.price_paise > 0) {
        PRODUCT.id = p.id;
        PRODUCT.price_paise = Number(p.price_paise);
        PRODUCT.price = inr(p.price_paise);
        PRODUCT.catalog = scrubProductCopy({
          ...(p.name ? { productName: p.name } : {}),
          ...(p.subtitle ? { productTag: p.subtitle } : {}),
          ...(p.description ? { productIntro: p.description } : {}),
          ...(Array.isArray(p.details?.facts) && p.details.facts.length ? { facts: p.details.facts } : {}),
        });
        PRODUCT.images = Array.isArray(p.images) ? p.images.filter((u) => typeof u === 'string' && /^(https:\/\/|\/[a-z0-9])/i.test(u)) : [];
        PRODUCT.compareAt = p.on_sale ? inr(p.regular_price_paise) : '';
        PRODUCT.badge = p.on_sale && p.campaign ? p.campaign.badge || '' : '';
        PRODUCT.saleEnds = p.on_sale && p.sale_ends_at ? p.sale_ends_at : '';
        listeners.forEach((f) => f());
      }
    } catch { /* keep text price */ }
    PRODUCT.ready = true; listeners.forEach((f) => f());
    return true;
  } catch (e) { PRODUCT.ready = true; listeners.forEach((f) => f()); return false; }
}

// Text helpers: T('home.heroButton') reads the live value; seoFor('shop') the live title/description.
export const T = (path) => { let v = LIVE.ui; for (const k of path.split('.')) { if (v == null) break; v = v[k]; } if (v == null) { v = DEFAULTS.ui; for (const k of path.split('.')) { if (v == null) break; v = v[k]; } } return v == null ? '' : v; };
export const seoFor = (key) => ({ ...(DEFAULTS.seo[key] || {}), ...(LIVE.seo[key] || {}) });

// Applies the media registry to whatever is on screen (and to anything rendered later).
const isVid = (f) => /\.(mp4|webm)$/i.test(f);
let mo = null, busy = false;
export function applyMedia() {
  if (typeof document === 'undefined') return;
  const reg = new Map(); for (const i of LIVE.media.items || []) reg.set(i.file, i);
  const defAlt = new Map(DEFAULTS.media.items.map((i) => [i.file, i.alt]));
  const swap = (el, attr) => {
    const o = el.getAttribute('data-orig-' + attr) || el.getAttribute(attr); if (!o || !o.startsWith('/')) return;
    const m = reg.get(o); if (!m) return;
    if (!el.hasAttribute('data-orig-' + attr)) el.setAttribute('data-orig-' + attr, o);
    const want = m.replacement || o; if (el.getAttribute(attr) !== want) { el.setAttribute(attr, want); if (el.tagName === 'VIDEO' && attr === 'src') el.load(); }
    if (attr === 'src' && el.tagName === 'IMG' && el.getAttribute('alt') !== '' && m.alt && m.alt !== defAlt.get(o) && el.getAttribute('alt') !== m.alt) el.setAttribute('alt', m.alt);
  };
  busy = true;
  document.querySelectorAll('img[src], video[src], video[poster], source[src], [style*="background-image"]').forEach((el) => {
    if (el.tagName === 'IMG' || el.tagName === 'SOURCE') swap(el, 'src');
    else if (el.tagName === 'VIDEO') { swap(el, 'src'); swap(el, 'poster'); }
    else { const mm = /url\(["']?([^"')]+)["']?\)/.exec(el.getAttribute('style') || ''); const o = el.getAttribute('data-orig-bg') || (mm && mm[1]); if (o && reg.has(o)) { el.setAttribute('data-orig-bg', o); const w = reg.get(o).replacement || o; if (!(el.getAttribute('style') || '').includes(w)) el.style.backgroundImage = 'url(' + w + ')'; const a = reg.get(o).alt; if (el.getAttribute('role') === 'img' && a && el.getAttribute('aria-label') !== a) el.setAttribute('aria-label', a); } }
  });
  busy = false;
  if (!mo && typeof MutationObserver !== 'undefined') { mo = new MutationObserver(() => { if (!busy) applyMedia(); }); mo.observe(document.body, { childList: true, subtree: true }); }
}
