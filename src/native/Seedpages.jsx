import { useState } from 'react';
import Shell from './Shell.jsx';
import Bottle3D from './Bottle3D.jsx';
import useHead from './useHead.js';

export function Shop({ c, bag, setBag }) {
  const [hov, setHov] = useState(false);
  useHead({ title: 'Shop | NextYou Circaden', description: 'Circaden is the NextYou nightly formula of Magnesium Bisglycinate, L-Theanine and Melatonin.', path: '/products' });
  return <Shell bag={bag} setBag={setBag}>
    <main id="main" className="nxs">
      <section className="nxs-hero" aria-label="Circaden"><h1>Circaden.<br />One nightly formula.</h1></section>
      <section className="nxs-grid">
        <article className="nxs-card" onPointerEnter={e => { if (e.pointerType !== "touch") setHov(true); }} onPointerLeave={e => { if (e.pointerType !== "touch") setHov(false); }} onTouchStart={() => setHov(true)} onPointerDown={e => { if (e.pointerType === "touch") setHov(true); }} onClick={e => { if (e.nativeEvent.pointerType === "touch" && !hov) { e.preventDefault(); setHov(true); } }}>
          <div className="nxs-cardtxt"><small>Sleep + Recovery</small><h2>Circaden</h2><p>Magnesium Bisglycinate, L-Theanine and Melatonin. Two capsules per serving.</p><a className="nxs-btn" href="/products/circaden">Learn more</a></div>
          <img src="/box-front.png" alt="Circaden pack" className={hov ? 'nxs-hid' : ''} />
          {hov && <div className="nxs-3d"><Bottle3D facts={c.facts} /><small>Drag or swipe to turn the bottle</small></div>}
        </article>
        <figure className="nxs-ph"><img src="/assets/eve-capsule1.webp" alt="Two capsules on a sage ceramic dish" /><figcaption>Read how Circaden is taken.</figcaption></figure>
      </section>
    </main>
  </Shell>;
}

export function Science({ bag, setBag }) {
  useHead({ title: 'Science | NextYou Circaden', description: 'The three ingredients in Circaden and the amounts per 2-capsule serving,.', path: '/science' });
  const D = [['d1', 'Magnesium Bisglycinate', '1,000 mg'], ['d2', 'L-Theanine', '200 mg'], ['d3', 'Melatonin', '2 mg']];
  return <Shell bag={bag} setBag={setBag}>
    <main id="main" className="nxs nxs-sci">
      <p className="nxs-lead">Circaden is a nightly formula with three ingredients, written out plainly. The label is the source for amounts and directions.</p>
      <div className="nxs-sec"><span>01</span><h2>Formula</h2></div>
      <div className="nxs-discs">{D.map(([k, n, d]) => <div key={k} className={'nxs-disc ' + k}><b>{n}</b><small>{d}</small></div>)}</div>
      <div className="nxs-cols"><div><h3>Per 2-capsule serving</h3><p>Magnesium Bisglycinate 1,000 mg (elemental Magnesium 110 mg), L-Theanine 200 mg and Melatonin 2 mg.</p></div><div><h3>Read the label</h3><p>Read the final label for directions and warnings.</p></div></div>
      <div className="nxs-sec"><span>02</span><h2>Documents</h2></div>
      <p className="nxs-note">Want to know how to read the label? The Quality page explains each part, and the Journal gives the sources behind each ingredient.</p>
    </main>
  </Shell>;
}
