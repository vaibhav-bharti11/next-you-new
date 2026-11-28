import { useEffect, useState } from 'react';
import Footer from './Footer.jsx';
import '../proof/proof.css';
import '../proof/home.css';
import '../proof/seed.css';
import './native.css';

import { NAV as LINKS } from './siteContent.js';
const FOOT = [...LINKS, ['Terms', '/terms-conditions'], ['Privacy', '/privacy-policy'], ['Accessibility', '/accessibility']];
const LEARN = [['Circaden basics', 'What is in it and how it is taken.', '/science', '/ed-capsule.jpg'], ['The evening transition', 'A slower way into the night.', '/journal/the-evening-transition', '/ed-bedside.jpg']];
const FEAT = [['Inside Circaden', 'The three ingredients, named plainly.', '/journal/inside-circaden', '/assets/circaden-open-box.png'], ['Understanding transparency', 'How to read a product document.', '/journal/understanding-transparency', '/ed-window.jpg']];
export const LearnMenu = ({ href }) => <div className="ed-lm"><a href={href} aria-haspopup="true">Learn</a>
  <div className="ed-lmenu">{LEARN.map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<h6>FEATURED ARTICLES</h6>{FEAT.map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<a className="all" href="/journal">All articles &rarr;</a></div></div>;
export const SUBS = [...LEARN, ...FEAT];
const BAG = 'ny-bag-v1';
export const useBag = () => {
  const [n, setN] = useState(() => Number(localStorage.getItem(BAG) || 0));
  useEffect(() => { localStorage.setItem(BAG, n); }, [n]);
  return [n, setN];
};

export default function Shell({ children, bag, setBag }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  return (
    <div className="ny nx sd">
      <a className="ny-skip" href="#main">Skip to content</a>
      <header className="sd-nav solid">
        <div className="sd-pill">
          <a href="/" className="sd-logo" aria-label="NextYou home">nextyou</a>
          <nav className="sd-links" aria-label="Primary">{LINKS.map(([t, h]) => t === 'Learn' ? <LearnMenu key={t} href={h} /> : <a key={t} href={h}>{t}</a>)}</nav>
        </div>
        <button className="sd-signin sd-bagbtn" onClick={() => setOpen(true)}>Bag ({bag})</button>
        <button className="sd-burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}><span /><span /></button>
        {menu && <nav className="sd-sheet" aria-label="Mobile">
          {LINKS.map(([t, h]) => <span key={t} style={{display:'contents'}}><a href={h} onClick={() => setTimeout(() => setMenu(false), 0)}>{t}</a>{t === 'Learn' && [...LEARN, ...FEAT].map(([t2, , h2]) => <a key={h2} className="sub" href={h2}>{t2}</a>)}</span>)}
        </nav>}
      </header>
      {children}
      <Footer />
      <div className={'nx-scrim' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'nx-drawer' + (open ? ' on' : '')} aria-hidden={!open}>
        <div className="nx-dh"><b>Your bag</b><button onClick={() => setOpen(false)}>Close</button></div>
        {bag === 0 ? <p className="nx-empty">Your bag is empty.</p> : (
          <div className="nx-line"><img src="/box-front.png" alt="" /><div><b>Circaden</b><small>60 veg capsules</small>
            <div className="nx-qty"><button onClick={() => setBag(bag - 1)}>-</button><span>{bag}</span><button onClick={() => setBag(bag + 1)}>+</button></div></div></div>)}
        <p className="nx-note">Preview only. Checkout and payment are not active, and nothing here creates an order.</p>
        <button className="ny-btn dark nx-disabled" disabled>Checkout unavailable</button>
      </aside>
    </div>
  );
}
