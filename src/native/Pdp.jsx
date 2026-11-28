import './editorial.css';
import { useEffect, useState } from 'react';
import Bottle3D from './Bottle3D.jsx';
import Shell from './Shell.jsx';
import useHead from './useHead.js';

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
  useHead({ title: 'Circaden | NextYou sleep and recovery formula', description: 'Circaden: Magnesium Bisglycinate 1,000 mg, L-Theanine 200 mg and Melatonin 2 mg per 2-capsule serving. 60 veg capsules.', path: '/products/circaden', json: { '@context': 'https://schema.org', '@type': 'Product', name: 'Circaden', brand: { '@type': 'Brand', name: 'NextYou' }, description: 'Sleep Architecture & Recovery Formula, 60 veg capsules.' } });
  const next = () => setI(k => (k + 1) % 4);
  const vid = (src, poster, label) => <video key={src} src={src} poster={poster} muted playsInline autoPlay preload="auto" aria-label={label} onEnded={next} onError={() => setTimeout(next, 4000)} />;
  const slides = [
    vid('/product-green.mp4', '/product-green.jpg', 'Circaden bottle floating, video'),
    vid('/product-navy.mp4', '/product-navy.jpg', 'Circaden bottle on a stone pedestal, video'),
    <div key="cap" className="pd-ill-wrap">{vid('/capsule-explainer.mp4', '/capsule-sage.jpg', 'Illustration of a capsule opening, video')}</div>,
    <img key="pack" src="/box-front.png" alt="Circaden box, front" className="pd-contain" />,
  ];
  useEffect(() => { if (i !== 3) return; const t = setTimeout(next, 5000); return () => clearTimeout(t); }, [i]);
  const add = () => setBag(bag + 1);
  return (
    <Shell bag={bag} setBag={setBag}>
      <main id="main" className="pd">
        <section className="pd-top">
          <div className="pd-media">
            <div className="pd-turn">{slides[i]}</div>
          </div>
          <div className="pd-info">
            <span className="sd-chip">NextYou</span>
            <h1>{c.productName}<sup>™</sup></h1>
            <p className="pd-tag">{c.productTag}</p>
            <p>{c.productIntro}</p>
            <p className="pd-price">{c.compareAt && <s style={{ opacity: .55, marginRight: 8 }}>{c.compareAt}</s>}{c.price}</p>
            <button className="sd-btn dark pd-cta nx-disabled" disabled>Add to bag unavailable in preview</button>
            <p className="pd-fine">Preview only: no checkout, no payment, no order is created.</p>
            <details open><summary>Formula<Plus /></summary>
              <p className="pd-fine">Per 2-capsule serving</p>
              <table><tbody>{c.facts.map(([n, a, s]) => <tr key={n}><td>{n}{s && <small> ({s})</small>}</td><td>{a}</td></tr>)}</tbody></table>
            </details>
            <details><summary>Directions<Plus /></summary><p className="pd-fine">Serving size: 2 capsules. Read the final label for directions and warnings.</p></details>
            <details><summary>Questions<Plus /></summary>{c.faq.slice(0, 4).map(([q, a]) => <p key={q}><b>{q}</b> {a}</p>)}<p><a href="/faq" className="pd-link">View all questions</a></p></details>
          </div>
        </section>

        <section className="pd-box">
          <h2>Inside the pack.</h2>
          <div className="pd-turn"><div className="pd-3d big"><Bottle3D facts={c.facts} /></div><div className="pd-turntxt"><h3>Turn it over.</h3><p>Drag, swipe or hover to rotate the bottle. The front, side and back panels all carry the supplied label content.</p><p className="pd-serv">Serving size: 2 capsules.</p></div></div>
        </section>

        <section className="pd-three" aria-label="Circaden at a glance">
          <article className="t1"><h3>Three ingredients</h3><p>Magnesium Bisglycinate, L-Theanine and Melatonin, named plainly on the label.</p></article>
          <article className="t2"><h3>Two capsules</h3><p>One nightly serving.</p></article>
          <article className="t3"><h3>Read the label</h3><p>Learn how to read a supplement label, and how we present quality information. <a href="/quality">Quality page</a></p></article>
        </section>
      </main>
    </Shell>
  );
}
