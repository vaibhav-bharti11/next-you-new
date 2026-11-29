import { useState, useEffect } from 'react';
import { subscribe } from './siteContent.js';
import { load } from './content.js';
import { useBag } from './Shell.jsx';
import Pdp from './Pdp.jsx';
import { Faq, Legal, Quality, Contact, LEGAL } from './Pages.jsx';
import useCms, { published } from './useCms.js';
import { Shop, Science, Basics } from './Seedpages.jsx';
import { LEGAL as LEGAL2 } from './copy.js';
import { AccountV2 } from './Account.jsx';
import { Journal, Article, Info, Story, LegalV2, QualityV2, ContactV2, FaqV2 } from './Editorial.jsx';
import Cms from './Cms.jsx';
export const NATIVE = ['/journal', '/journal/the-evening-transition', '/journal/inside-circaden', '/journal/understanding-transparency', '/story', '/shipping', '/returns', '/track-order', '/account', '/products/circaden', '/products', '/science', '/basics', '/faq', '/terms-conditions', '/privacy-policy', '/accessibility', '/quality', '/contact'];
export default function Router({ path }) {
  const [, tick] = useState(0);
  useEffect(() => { const off = subscribe(() => tick((n) => n + 1)); return off; }, []);
  const c = load();
  const [bag, setBag] = useBag();
  const p = { c, bag, setBag };
  
  const V2 = true;
  if (V2) {
    if (path === '/quality') return <QualityV2 {...p} />;
    if (path === '/contact') return <ContactV2 {...p} />;
    if (path === '/faq') return <FaqV2 rows={p.c.faq} {...p} />;
    const k = { '/terms-conditions': 'terms', '/privacy-policy': 'privacy', '/accessibility': 'access' }[path];
    if (k) return <LegalV2 k={k} LEGAL={LEGAL2} {...p} />;
  }
  if (path === '/journal') return <Journal {...p} />;
  if (path.startsWith('/journal/')) return <Article slug={path.slice(9)} {...p} />;
  if (path === '/story') return <Story {...p} />;
  if (path === '/account') return <AccountV2 {...p} />;
  if (['/shipping', '/returns', '/track-order'].includes(path)) return <Info path={path} {...p} />;
  if (path === '/products') return <Shop {...p} />;
  if (path === '/science') return <Science {...p} />;
  if (path === '/basics') return <Basics {...p} />;
  if (path === '/quality') return <Quality {...p} />;
  if (path === '/contact') return <Contact {...p} />;
  if (path === '/faq') return <Faq {...p} />;
  if (path === '/terms-conditions') return <Legal k="terms" {...p} />;
  if (path === '/privacy-policy') return <Legal k="privacy" {...p} />;
  if (path === '/accessibility') return <Legal k="access" {...p} />;
  return <Pdp {...p} />;
}
