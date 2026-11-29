import { useState } from 'react';
import Shell from './Shell.jsx';
import Bottle3D from './Bottle3D.jsx';
import useHead from './useHead.js';
import { PageArt } from './Editorial.jsx';
import { CampaignBanner } from './Shell.jsx';
import { SCIENCE, BASICS, T, LIVE, seoFor } from './siteContent.js';

export function Shop({ c, bag, setBag }) {
  const [hov, setHov] = useState(false);
  useHead({ title: seoFor('shop').title, description: seoFor('shop').description, path: '/products' });
  return <Shell bag={bag} setBag={setBag}>
    <main id="main" className="nxs">
      <section className="nxs-hero" aria-label="Circaden"><h1>{T('shop.titleLine1')}<br />{T('shop.titleLine2')}</h1></section>
      <CampaignBanner />
      <section className="nxs-grid">
        <article className="nxs-card" onPointerEnter={e => { if (e.pointerType !== "touch") setHov(true); }} onPointerLeave={e => { if (e.pointerType !== "touch") setHov(false); }} onTouchStart={() => setHov(true)} onPointerDown={e => { if (e.pointerType === "touch") setHov(true); }} onClick={e => { if (e.nativeEvent.pointerType === "touch" && !hov) { e.preventDefault(); setHov(true); } }}>
          <div className="nxs-cardtxt"><small>{T('shop.cardTag')}</small><h2>{T('shop.cardName')}</h2><p>{T('shop.cardText')}</p><a className="nxs-btn" href={T('shop.cardLink')}>{T('shop.cardButton')}</a></div>
          <img src="/box-front.png" alt="Circaden pack" className={hov ? 'nxs-hid' : ''} />
          {hov && <div className="nxs-3d"><Bottle3D facts={c.facts} /><small>{T('shop.dragHint')}</small></div>}
        </article>
        <figure className="nxs-ph"><img src="/assets/eve-capsule1.webp" alt="Two capsules on a sage ceramic dish" /><figcaption>{T('shop.photoCaption')}</figcaption></figure>
      </section>
    </main>
  </Shell>;
}

const SecList = ({ d, from = 2, art }) => <>
  {d.sections.map((x, i) => <div key={i} style={{ display: 'contents' }}>{false}<section><div className="nxs-sec"><span>{String(i + from).padStart(2, '0')}</span><h2>{x.heading}</h2></div><div className="nxs-prose">{x.rows.map((r, j) => <div key={j} className="nxs-row"><h3>{r.title}</h3><p>{r.body}</p></div>)}</div></section>{art && i === 1 && <PageArt k={art} part="a" />}{art && i === Math.max(2, d.sections.length - 2) && <PageArt k={art} part="b" />}</div>)}
  {d.sources && d.sources.length > 0 && <><div className="nxs-sec"><span>{String(d.sections.length + from).padStart(2, '0')}</span><h2>{d.sourcesHeading || T('science.sourcesFallback')}</h2></div><ol className="nxs-src">{d.sources.map((x, i) => <li key={i}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></li>)}</ol></>}
  {d.after && <p className="nxs-after">{d.after}{(d.afterLinks || []).map((l, i) => <span key={i}>{i ? ' · ' : ' '}<a href={l.url}>{l.title}</a></span>)}</p>}
</>;
export function Science({ bag, setBag }) {
  useHead({ title: seoFor('science').title, description: seoFor('science').description, path: '/science' });
  const D = LIVE.ui.science.discs.map((x, i) => ['d' + (i + 1), x[0], x[1]]);
  return <Shell bag={bag} setBag={setBag}>
    <main id="main" className="nxs nxs-sci">
      <h1 className="nxs-h1">{T('science.title')}</h1>
      <p className="nxs-lead">{SCIENCE.lead}</p>
      <div className="nxs-sec"><span>01</span><h2>{T('science.formulaHeading')}</h2></div>
      <div className="nxs-discs">{D.map(([k, n, d]) => <div key={k} className={'nxs-disc ' + k}><b>{n}</b><small>{d}</small></div>)}</div>
      <div className="nxs-cols"><div><h3>{T('science.servingHeading')}</h3><p>{T('science.servingText')}</p></div><div><h3>{T('science.labelHeading')}</h3><p>{T('science.labelText')}</p></div></div>
      <figure className="nxs-fig"><img src="/sci-minerals.jpg" alt="Coarse mineral salt crystals, a glass of water and green sage leaves on pale stone" loading="lazy" /></figure>
      <SecList d={SCIENCE} art="science" />
    </main>
  </Shell>;
}
export function Basics({ bag, setBag }) {
  useHead({ title: seoFor('basics').title, description: seoFor('basics').description, path: '/basics' });
  return <Shell bag={bag} setBag={setBag}>
    <main id="main" className="nxs nxs-sci">
      <h1 className="nxs-h1">{T('basics.title')}</h1>
      <p className="nxs-lead">{BASICS.lead}</p>
      <figure className="nxs-fig"><img src="/basics-evening.jpg" alt="A ceramic carafe, a glass of water and a folded linen cloth on a bedside table at dusk" loading="lazy" /></figure>
      <SecList d={BASICS} from={1} art="basics" />
    </main>
  </Shell>;
}
