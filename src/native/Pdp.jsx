import './editorial.css';
import { useEffect, useState } from 'react';
import Bottle3D from './Bottle3D.jsx';
import Shell, { addToBag, syncBagProduct } from './Shell.jsx';
import useHead from './useHead.js';
import { T, LIVE, PRODUCT, seoFor, subscribe } from './siteContent.js';

const Plus = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="pd-plus"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>;

export default function Pdp({ c, bag, setBag }) {
  const [i, setI] = useState(0);
  const [row, setRow] = useState(0);
  const [faq, setFaq] = useState(0);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const f = () => setBar(scrollY > 700);
    f(); addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  useHead({ title: seoFor('product').title, description: seoFor('product').description, path: '/products/circaden', json: { '@context': 'https://schema.org', '@type': 'Product', name: 'Circaden', brand: { '@type': 'Brand', name: 'NextYou' }, description: c.productTag } });
  const [late, setLate] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLate(true), 6000); return () => clearTimeout(t); }, []);
  const [, force] = useState(0);
  useEffect(() => subscribe(() => {
    force((n) => n + 1);
    if (PRODUCT.id) syncBagProduct({ id: PRODUCT.id, slug: 'circaden', name: c.productName, price_paise: PRODUCT.price_paise });
  }), [c.productName]);
  const next = () => setI(k => (k + 1) % slides.length);
  const vid = (src, poster, label) => <video key={src} src={src} poster={poster} muted playsInline autoPlay preload="auto" aria-label={label} onEnded={next} onError={() => setTimeout(next, 4000)} />;
  const slides = [
    <img key="pack" src="/assets/circaden-pack-clean.png" alt="Circaden bottle in its open presentation box, label showing Magnesium Bisglycinate and L-Theanine" className="pd-contain" />,
    <div key="cap" className="pd-ill-wrap">{vid('/capsule-explainer.mp4', '/capsule-sage.jpg', 'Illustration of a capsule opening, video')}</div>,
    <img key="box" src="/box-front.png" alt="Circaden box, front" className="pd-contain" />,
  ];
  // The gallery is local media and never depends on the catalog, so it must not wait for it.
  const shown = slides;
  useEffect(() => { if (i !== slides.length - 1) return; const t = setTimeout(next, 5000); return () => clearTimeout(t); }, [i]);
  const add = () => addToBag([{ id: PRODUCT.id || 'circaden', product_slug: 'circaden', name: c.productName, price_paise: Number(PRODUCT.price_paise) || 0, quantity: 1 }]);
  return (
    <Shell bag={bag} setBag={setBag}>
      <main id="main" className="pd">
        <section className="pd-top">
          <div className="pd-media">
            <div className="pd-turn">{shown[Math.min(i, shown.length - 1)]}</div>
          </div>
          <div className="pd-info">
            <span className="sd-chip">{T('pdp.brandChip')}</span>
            <h1>{c.productName}<sup>™</sup></h1>
            <p className="pd-tag">{c.productTag}</p>
            <p>{c.productIntro}</p>
            <p className="pd-price" style={!PRODUCT.ready ? { visibility: 'hidden' } : undefined}>{PRODUCT.compareAt && <s style={{ opacity: .55, marginRight: 8 }}>{PRODUCT.compareAt}</s>}{PRODUCT.price}{PRODUCT.badge && <em className="pd-badge">{PRODUCT.badge}</em>}</p>
            <button className="sd-btn dark pd-cta" onClick={add}>Add to bag</button>
            <p className="pd-save"><a href="/account?save=circaden">{T('pdp.wishlistLink')}</a></p>
            <p className="pd-fine">{T('pdp.previewNote')}</p>
            <details open><summary>{T('pdp.formulaHeading')}<Plus /></summary>
              <p className="pd-fine">{T('pdp.formulaSub')}</p>
              <table><tbody>{c.facts.map(([n, a, s]) => <tr key={n}><td>{n}{s && <small> ({s})</small>}</td><td>{a}</td></tr>)}</tbody></table>
            </details>
            <details><summary>{T('pdp.directionsHeading')}<Plus /></summary><p className="pd-fine">{T('pdp.directionsText')}</p></details>
            <details><summary>{T('pdp.questionsHeading')}<Plus /></summary>{c.faq.slice(0, 4).map(([q, a]) => <p key={q}><b>{q}</b> {a}</p>)}<p><a href="/faq" className="pd-link">{T('pdp.allQuestionsLabel')}</a></p></details>
          </div>
        </section>

        <section className="pd-box">
          <h2>{T('pdp.packHeading')}</h2>
          <div className="pd-turn"><div className="pd-3d big"><Bottle3D facts={c.facts} /></div><div className="pd-turntxt"><h3>{T('pdp.turnHeading')}</h3><p>{T('pdp.turnText')}</p><p className="pd-serv">{T('pdp.servingLine')}</p></div></div>
        </section>

        <section className="pd-three" aria-label={T('pdp.glanceLabel')}>
          <article className="t1"><h3>{LIVE.ui.pdp.glance[0][0]}</h3><p>{LIVE.ui.pdp.glance[0][1]}</p></article>
          <article className="t2"><h3>{LIVE.ui.pdp.glance[1][0]}</h3><p>{LIVE.ui.pdp.glance[1][1]}</p></article>
          <article className="t3"><h3>{LIVE.ui.pdp.glance[2][0]}</h3><p>{LIVE.ui.pdp.glance[2][1]} <a href={T('pdp.glanceLink')}>{T('pdp.glanceLinkLabel')}</a>.</p></article>
        </section>
      </main>
    </Shell>
  );
}
