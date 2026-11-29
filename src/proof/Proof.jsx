import { LIVE, NAV, T, seoFor } from '../native/siteContent.js';
import './proof.css';
import Footer from '../native/Footer.jsx';
import './home.css';
import './seed.css';
import { useEffect, useRef, useState } from 'react';
import useHead from '../native/useHead.js';
import { LearnMenu, getSubs, CampaignBar, CampaignBanner } from '../native/Shell.jsx';
import '../native/editorial.css';
import Bottle3D from '../native/Bottle3D.jsx';

const FACTS_FOR_3D = [['Magnesium Bisglycinate', '1,000 mg', 'elemental Magnesium 110 mg'], ['L-Theanine', '200 mg', ''], ['Melatonin', '2 mg', '']];
const Arrow = () => <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function Proof() {
  const H = LIVE.home, U = LIVE.ui.home, LINKS = NAV.slice(0, 3);
  const trackRef = useRef(null), trackIn = useRef(null);
  useEffect(() => {
    const sec = trackRef.current, tr = trackIn.current; if (!sec || !tr) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const view = tr.parentElement; let raf = 0;
    const rng = () => Math.max(1, view.scrollWidth - view.clientWidth);
    const prog = () => Math.min(rng(), Math.max(0, (innerHeight * 0.5 - sec.getBoundingClientRect().top) * 0.5));
    let last = prog();
    const upd = () => { raf = 0; const p = prog(); const d = p - last; last = p; if (d) view.scrollLeft = Math.min(rng(), Math.max(0, view.scrollLeft + d)); };
    const soft = () => { const c = view.querySelector('.round'); if (!c) return; const r = c.getBoundingClientRect(), vw = innerWidth, w = r.width; const tin = Math.min(1, Math.max(0, (vw - r.left) / (w * 0.85))), tout = Math.min(1, Math.max(0, r.right / (w * 0.85))); const t = Math.min(tin, tout), e = t * t * (3 - 2 * t); c.style.opacity = String(0.25 + 0.75 * e); c.style.transform = 'scale(' + (0.72 + 0.28 * e) + ')'; };
    const on = () => { if (!raf) raf = requestAnimationFrame(() => { upd(); soft(); }); };
    view.addEventListener('scroll', on, { passive: true }); soft();
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { view.removeEventListener('scroll', on); removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  useHead({ title: seoFor('home').title, description: seoFor('home').description, path: '/' });
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const f = () => setSolid(scrollY > 24);
    f(); addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  const vref = (el) => { if (el) { playing ? el.play().catch(() => {}) : el.pause(); } };
  return (
    <div className="ny sd">
      <a className="ny-skip" href="#main">{T('header.skipLink')}</a>
      <CampaignBar />
      <header className={"sd-nav" + (solid ? " solid" : "")}>
        <div className="sd-pill">
          <a href="/" className="sd-logo" aria-label="NextYou home"><img className="sd-logoimg" src={'/nextyou-logo-'+(solid ? 'dark' : 'light')+'.png'} alt={T('header.logo')} width="110" height="27" /></a>
          <nav className="sd-links" aria-label="Primary">{LINKS.map(([t, h], ix) => ix === 2 ? <LearnMenu key={t} href={h} label={t} /> : <a key={t} href={h}>{t}</a>)}</nav>
        </div>
        <a className="sd-signin" href={T('header.shopButtonLink')}>{T('header.shopButton')}</a>
        <button className="sd-burger" aria-label={open ? T('header.menuCloseLabel') : T('header.menuOpenLabel')} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
        {open && <nav className="sd-sheet" aria-label="Mobile">
          {NAV.map(([t, h], ix) => <span key={t} style={{ display: 'contents' }}><a href={h} onClick={() => setTimeout(() => setOpen(false), 0)}>{t}</a>{ix === 2 && getSubs().map(([t2, , h2]) => <a key={h2} className="sub" href={h2}>{t2}</a>)}</span>)}
        </nav>}
      </header>

      <main id="main">
        <section className="sd-hero">
          <video className="sd-hv sd-hv-d" src="/hero-bottle-d.mp4" poster="/hero-bottle-d.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
          <video className="sd-hv sd-hv-m" src="/hero-bottle-m.mp4" poster="/hero-bottle-m.jpg" muted loop playsInline autoPlay preload="auto" aria-hidden="true" />
          <div className="sd-hero-in">
            <h1>{H.heroTitle}</h1>
            <p>{H.heroSub}</p>
            <a className="sd-btn light" href={U.heroButtonLink}>{U.heroButton}</a>
          </div>
          <img className="sd-hero-box" src="/box-front.png" alt="Circaden box, front" />
          <a className="sd-hero-chip" href={U.heroButtonLink}><img src="/box-front.png" alt="" /><span><b>{U.chipName}</b><small>{U.chipSub}</small></span><i>{U.chipButton}</i></a>
        </section>

        <CampaignBanner />
        <section className="sd-strip">
          <h2>{H.stripTitle}</h2>
          <ul>
            {U.facts.map(([v, n, s]) => <li key={n}><span>{n}</span><b>{v}</b>{s && <em>{s}</em>}</li>)}
          </ul>
        </section>

        <section className="sd-glass" id="science">
          <video ref={vref} className="sd-glass-bg" src="/circaden-ambient-loop.mp4" muted loop playsInline autoPlay aria-hidden="true" />
          <div className="sd-panel">
            <div className="sd-copy">
              <small className="sd-eyebrow">● {H.formulaTag}</small>
              <h2>{H.formulaTitle}</h2>
              <a className="sd-btn light" href={U.heroButtonLink}>{U.formulaButton}</a>
              <div className="sd-stat"><span><b className="sd-chip">{U.chipName}</b> {U.formulaStatLabel}</span><strong>{U.formulaStatValue}</strong></div>
            </div>
            <div className="sd-bottle sd-capv"><video ref={vref} src="/capsule-explainer.mp4" poster="/capsule-explainer.jpg" muted loop playsInline autoPlay aria-label="Illustration of a capsule opening and closing" />
              
              <p className="sd-call c1"><b>{U.callouts[0][0]}</b>{U.callouts[0][1]}</p>
              <p className="sd-call c2"><b>{U.callouts[1][0]}</b>{U.callouts[1][1]}</p>
              <p className="sd-call c3"><b>{U.callouts[2][0]}</b>{U.callouts[2][1]}</p>
            </div>
          </div>
          <button className="sd-pause" onClick={() => setPlaying(!playing)} aria-label={playing ? U.pauseLabel : U.playLabel}>{playing ? 'II' : '▶'}</button>
        </section>

        <section className="sd-shop">
          <h2>{H.shopTitle}</h2>
          <p>{H.shopIntro} <a href={U.heroButtonLink}>{U.shopLink}</a></p>
          <div className="sd-prod">
            <img src="/box-front.png" alt="Circaden box" />
            <b className="sd-chip">{U.chipName}<sup>™</sup></b>
            <h3>{H.shopTag}</h3>
            <p>{U.shopCardSub}</p>
            <a className="sd-btn dark" href={U.heroButtonLink}>{U.shopCardButton}</a>
          </div>
        </section>

        <section className="sd-disc">
          <a className="sd-disc-card" href={U.discoverLink} aria-label="Discover: the science behind better sleep">
            <video src="/discover-head.mp4" poster="/discover-head.jpg" muted loop playsInline autoPlay preload="auto" aria-label="Illustration of a human head in profile with the brain visible" />
            
            <span className="sd-disc-pill">{U.discoverLabel} <span className="sd-play"><Arrow /></span></span>
          </a>
          <div className="sd-disc-t"><p className="sd-crumb">{U.discoverCrumb}&nbsp;&nbsp;/&nbsp;&nbsp;<b>{U.discoverCrumbTitle}</b></p>
            <h2>{H.discTitle}</h2>
            <p>{H.discText}</p></div>
        </section>

        <section className="sd-evening">
          <h2>{H.evTitle}</h2>
          <div className="sd-ev-grid">
            <figure className="a"><img src="/evening-room.jpg" alt="A softly lit bedside lamp in a dark bedroom" /><figcaption>{H.evCap1}</figcaption></figure>
            <figure className="b"><img src="/evening-books.jpg" alt="Books and glasses on a bedside table" /><figcaption>{H.evCap2}</figcaption></figure>
          </div>
          {H.evNote && <p>{H.evNote}</p>}
        </section>

        <section className="sd-duo">
          <div className="sd-duo-l">
            <div className="sd-plate sage big"><small>{U.plates[0][0]}</small><b>{U.plates[0][1]}</b>{U.plates[0][2] && <em>{U.plates[0][2]}</em>}</div>
            <div className="sd-plate cream"><small>{U.plates[1][0]}</small><b>{U.plates[1][1]}</b></div>
            <div className="sd-plate navy"><small>{U.plates[2][0]}</small><b>{U.plates[2][1]}</b></div>
          </div>
          <div className="sd-duo-r">
            <span className="sd-badge">{H.duoTag}</span>
            <h2>{H.duoTitle}</h2>
            <p>{H.duoText}</p>
            <a className="sd-btn dark" href={U.heroButtonLink}>{U.duoButton}</a>
          </div>
        </section>
        <section className="sd-ugc" ref={trackRef}>
          <h2 className="sd-ugc-h">{H.ugcTitle}</h2>
          <div className="sd-ugc-view"><div className="sd-ugc-track" ref={trackIn}>
            <figure className="sd-ugc-c tall"><img src="/assets/eve-bedside2.webp" alt="A bedside table with a warm lamp and a glass of water at dusk" /></figure>
            <figure className="sd-ugc-c tall cap"><img src="/assets/eve-capsule1.webp" alt="Two capsules on a sage ceramic dish beside a sprig of leaves" /><figcaption>{U.ugcCaption}</figcaption></figure>
            <figure className="sd-ugc-c round"><img src="/assets/eve-window2.webp" alt="A bedroom window at blue hour with a plant on the sill" /></figure>
            <figure className="sd-ugc-c tall"><img src="/hero-scene.jpg" alt="The Circaden pack on an oak table in warm light" /></figure>
            <figure className="sd-ugc-c tall"><img src="/assets/eve-bed1.webp" alt="An open book and reading glasses on linen bedding" /></figure>
          </div></div>
        </section>


        <section className="sd-twin">
          <div className="sd-twin-a">
            <img className="sd-twin-bg" src="/evening-room.jpg" alt="" />
            <h2>{T('header.logo')}<i>{U.qualityBadge}</i></h2>
            <p>{H.qualityText}</p>
            <a className="sd-btn light" href={U.qualityLink}>{U.qualityButton}</a>
          </div>
          <div className="sd-twin-b">
            <img className="sd-twin-bgb" src="/product-navy.jpg" alt="" />
            <div><img className="sd-twin-box" src="/box-front.png" alt="Circaden pack" /><h3>{H.closeTitle}</h3><p>{H.closeText}</p><a className="sd-btn light" href={U.heroButtonLink}>{U.closeButton}</a></div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
