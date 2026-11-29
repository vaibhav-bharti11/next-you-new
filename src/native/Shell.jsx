import { useEffect, useRef, useState } from 'react';
import Footer from './Footer.jsx';
import '../proof/proof.css';
import '../proof/home.css';
import '../proof/seed.css';
import './native.css';

import { NAV, T, LIVE } from './siteContent.js';
const learn = () => LIVE.ui.learnMenu.items.map((x) => [x.title, x.text, x.link, x.image]);
const feat = () => LIVE.ui.learnMenu.featured.map((x) => [x.title, x.text, x.link, x.image]);
export const LearnMenu = ({ href, label }) => <div className="ed-lm"><a href={href} aria-haspopup="true">{label || 'Learn'}</a>
  <div className="ed-lmenu">{learn().map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<h6>{T('learnMenu.featuredHeading')}</h6>{feat().map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<a className="all" href={T('learnMenu.allLink')}>{T('learnMenu.allLabel')} &rarr;</a></div></div>;
export const getSubs = () => [...learn(), ...feat()];

let CAMP = null;
const loadCamps = () => CAMP || (CAMP = fetch((import.meta.env.VITE_SUPABASE_URL || 'https://muupmxjhaxowihmiwedc.supabase.co') + '/functions/v1/store-api/campaigns', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } }).then(r => r.ok ? r.json() : { campaigns: [] }).then(j => (j.campaigns || []).filter(c => c.ends_at ? Date.parse(c.ends_at) > Date.now() : true)).catch(() => []));
if (typeof window !== 'undefined') loadCamps();
export const useCampaigns = () => { const [l, setL] = useState([]); useEffect(() => { let on = true; loadCamps().then(x => { if (on) setL(x); }); return () => { on = false; }; }, []); return l; };
export function CampaignBar() {
  const c = useCampaigns().find(x => x.bar_text);
  const ref = useRef(null);
  useEffect(() => { document.body.classList.toggle('has-camp', !!c); const set = () => document.body.style.setProperty('--camp-h', (c && ref.current ? ref.current.offsetHeight : 0) + 'px'); set(); addEventListener('resize', set); return () => { removeEventListener('resize', set); document.body.classList.remove('has-camp'); document.body.style.removeProperty('--camp-h'); }; }, [c]);
  if (!c) return null;
  const st = { background: c.bar_bg || '#1c3a13', color: c.bar_fg || '#ffffff' };
  return <div ref={ref} className="camp-bar" style={st} role="region" aria-label="Announcement">{c.bar_link ? <a href={c.bar_link} style={{ color: 'inherit' }}>{c.bar_text}</a> : <span>{c.bar_text}</span>}</div>;
}
export function CampaignBanner() {
  const c = useCampaigns().find(x => x.banner_title || x.banner_image);
  if (!c) return null;
  return <section className="camp-banner" aria-label={c.name}>{c.banner_image && <img src={c.banner_image} alt="" loading="lazy" />}<div><h2>{c.banner_title}</h2>{c.banner_text && <p>{c.banner_text}</p>}{c.banner_button && c.banner_link && <a className="nxs-btn" href={c.banner_link}>{c.banner_button}</a>}</div></section>;
}
const BAG = 'ny-bag-v1';
const ITEMS = 'ny-bag-items-v1';
export const readItems = () => { try { const v = JSON.parse(localStorage.getItem(ITEMS) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const count = list => list.reduce((n, i) => n + i.quantity, 0);
export const writeItems = list => { try { localStorage.setItem(ITEMS, JSON.stringify(list)); localStorage.setItem(BAG, count(list)); window.dispatchEvent(new Event('ny-bag')); } catch { /* ignore */ } };
// Adds lines to the preview bag, merging by product. Never creates an order.
export const addToBag = lines => { const cur = readItems(); lines.forEach(l => { const f = cur.find(x => x.id === l.id); if (f) f.quantity = Math.min(99, f.quantity + l.quantity); else cur.push({ ...l, quantity: Math.min(99, l.quantity) }); }); writeItems(cur); };
export const useBag = () => {
  const [n, setN] = useState(() => { const it = readItems(); return it.length ? count(it) : Number(localStorage.getItem(BAG) || 0); });
  useEffect(() => { localStorage.setItem(BAG, n); }, [n]);
  useEffect(() => { const f = () => { const it = readItems(); setN(it.length ? count(it) : Number(localStorage.getItem(BAG) || 0)); }; window.addEventListener('ny-bag', f); return () => window.removeEventListener('ny-bag', f); }, []);
  return [n, setN];
};

export default function Shell({ children, bag, setBag }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [signed, setSigned] = useState(false);
  const [items, setItems] = useState(readItems);
  useEffect(() => { const f = () => setItems(readItems()); window.addEventListener('ny-bag', f); return () => window.removeEventListener('ny-bag', f); }, []);
  const setQty = (id, q) => writeItems(readItems().map(x => x.id === id ? { ...x, quantity: q } : x).filter(x => x.quantity > 0));
  useEffect(() => { try { setSigned(localStorage.getItem('ny-in') === '1'); } catch { /* ignore */ } }, []);
  useEffect(() => { if (!menu) return undefined; const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, [menu]);
  const LINKS = NAV;
  const acct = signed ? T('header.accountLabel') : T('header.loginLabel');
  return (
    <div className="ny nx sd">
      <a className="ny-skip" href="#main">{T('header.skipLink')}</a>
      <CampaignBar />
      <header className="sd-nav solid">
        <div className="sd-pill">
          <a href="/" className="sd-logo" aria-label="NextYou home"><img className="sd-logoimg" src={'/nextyou-logo-'+('dark')+'.png'} alt={T('header.logo')} width="110" height="27" /></a>
          <nav className="sd-links" aria-label="Primary">{LINKS.map(([t, h], ix) => ix === 2 ? <LearnMenu key={t} href={h} label={t} /> : <a key={t} href={h}>{t}</a>)}</nav>
        </div>
        <a className="sd-signin sd-loginbtn" href="/account">{acct}</a>
        <button className="sd-signin sd-bagbtn" onClick={() => setOpen(true)}>{T('header.bagLabel')} ({bag})</button>
        <button className="sd-burger" aria-label={menu ? T('header.menuCloseLabel') : T('header.menuOpenLabel')} aria-expanded={menu} onClick={() => setMenu(!menu)}><span /><span /></button>
        {menu && <nav className="sd-sheet" aria-label="Mobile">
          <a href="/account" onClick={() => setTimeout(() => setMenu(false), 0)}>{acct}</a>
          {LINKS.map(([t, h], ix) => <span key={t} style={{display:'contents'}}><a href={h} onClick={() => setTimeout(() => setMenu(false), 0)}>{t}</a>{ix === 2 && getSubs().map(([t2, , h2]) => <a key={h2} className="sub" href={h2}>{t2}</a>)}</span>)}
        </nav>}
      </header>
      {children}
      <Footer />
      <div className={'nx-scrim' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
      <aside className={'nx-drawer' + (open ? ' on' : '')} aria-hidden={!open}>
        <div className="nx-dh"><b>{T('bag.title')}</b><button onClick={() => setOpen(false)}>{T('bag.close')}</button></div>
        {bag === 0 ? <p className="nx-empty">{T('bag.empty')}</p> : items.length ? items.map(i => (
          <div key={i.id} className="nx-line"><img src="/box-front.png" alt="" /><div><b>{i.name}</b><small>{i.price_paise ? 'INR ' + (i.price_paise / 100).toLocaleString('en-IN') + ' ' + T('bag.each') : T('bag.servingLine')}</small>
            <div className="nx-qty"><button onClick={() => setQty(i.id, i.quantity - 1)} aria-label={'Remove one ' + i.name}>-</button><span>{i.quantity}</span><button onClick={() => setQty(i.id, Math.min(99, i.quantity + 1))} aria-label={'Add one ' + i.name}>+</button></div></div></div>))
          : (
          <div className="nx-line"><img src="/box-front.png" alt="" /><div><b>Circaden</b><small>{T('bag.servingLine')}</small>
            <div className="nx-qty"><button onClick={() => setBag(bag - 1)}>-</button><span>{bag}</span><button onClick={() => setBag(bag + 1)}>+</button></div></div></div>)}
        <p className="nx-note">{T('bag.note')}</p>
        <button className="ny-btn dark nx-disabled" disabled>{T('bag.checkout')}</button>
      </aside>
    </div>
  );
}
