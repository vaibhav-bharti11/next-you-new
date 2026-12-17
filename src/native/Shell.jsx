import { useEffect, useRef, useState } from 'react';
import Footer from './Footer.jsx';
import '../proof/proof.css';
import '../proof/home.css';
import '../proof/seed.css';
import './native.css';

import { NAV, T, LIVE } from './siteContent.js';

const API_BASE = import.meta.env.VITE_SUPABASE_URL || '';
let razorpayScript;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  if (!razorpayScript) razorpayScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Razorpay Checkout could not be loaded. Check your connection and try again.'));
    document.head.appendChild(script);
  });
  return razorpayScript;
}
const learn = () => LIVE.ui.learnMenu.items.map((x) => [x.title, x.text, x.link, x.image]);
const feat = () => LIVE.ui.learnMenu.featured.map((x) => [x.title, x.text, x.link, x.image]);
export const LearnMenu = ({ href, label }) => <div className="ed-lm"><a href={href} aria-haspopup="true">{label || 'Learn'}</a>
  <div className="ed-lmenu">{learn().map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<h6>{T('learnMenu.featuredHeading')}</h6>{feat().map(([t2, s2, h2, im]) => <a key={h2} href={h2}><span className="th" style={{ backgroundImage: `url(${im})` }} /><span><b>{t2}</b><small>{s2}</small></span></a>)}<a className="all" href={T('learnMenu.allLink')}>{T('learnMenu.allLabel')} &rarr;</a></div></div>;
export const getSubs = () => [...learn(), ...feat()];

let CAMP = null;
const loadCamps = () => CAMP || (CAMP = fetch((import.meta.env.VITE_SUPABASE_URL || 'https://kisewvontarimskgagnw.supabase.co') + '/functions/v1/store-api/campaigns', { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' } }).then(r => r.ok ? r.json() : { campaigns: [] }).then(j => (j.campaigns || []).filter(c => c.ends_at ? Date.parse(c.ends_at) > Date.now() : true)).catch(() => []));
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
export const syncBagProduct = product => {
  const cur = readItems(), item = cur.find(x => x.id === product.id || x.id === product.slug || x.product_slug === product.slug);
  if (!item) return;
  Object.assign(item, { id: product.id, product_slug: product.slug, name: product.name, price_paise: product.price_paise });
  writeItems(cur);
};
export const addToBag = lines => { const cur = readItems(); lines.forEach(l => { const f = cur.find(x => x.id === l.id || x.product_slug === l.product_slug); if (f) Object.assign(f, l, { quantity: Math.min(99, f.quantity + l.quantity) }); else cur.push({ ...l, quantity: Math.min(99, l.quantity) }); }); writeItems(cur); };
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
  const [payBusy, setPayBusy] = useState(false);
  const [payMessage, setPayMessage] = useState('');
  const [delivery, setDelivery] = useState({ name: '', email: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });
  useEffect(() => { const f = () => setItems(readItems()); window.addEventListener('ny-bag', f); return () => window.removeEventListener('ny-bag', f); }, []);
  const setQty = (id, q) => writeItems(readItems().map(x => x.id === id ? { ...x, quantity: q } : x).filter(x => x.quantity > 0));
  const checkout = async () => {
    if (payBusy || !items.length) return;
    const form = document.querySelector('#ny-delivery-form');
    if (!form?.reportValidity()) return;
    setPayBusy(true); setPayMessage('');
    try {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
      const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
      if (!API_BASE || !key) throw new Error('Checkout is not configured yet.');
      const headers = { 'Content-Type': 'application/json', apikey: publishableKey };
      const orderResponse = await fetch(API_BASE + '/functions/v1/store-api/create-order', { method: 'POST', headers, body: JSON.stringify({ items: items.map(i => ({ ...(i.id && /^[0-9a-f-]{36}$/i.test(i.id) ? { product_id: i.id } : { product_slug: i.product_slug || i.id }), quantity: i.quantity })), customer: { name: delivery.name, email: delivery.email, phone: delivery.phone }, shipping_address: { line1: delivery.line1, line2: delivery.line2, city: delivery.city, state: delivery.state, pincode: delivery.pincode, country: 'IN' } }) });
      const orderData = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(orderData.error || 'Could not start checkout.');
      await loadRazorpay();
      const modal = new window.Razorpay({ key: orderData.key_id || key, order_id: orderData.order_id, amount: orderData.amount, currency: orderData.currency, name: 'NextYou', description: 'Circaden', image: '/nextyou-logo-dark.png', prefill: { name: delivery.name, email: delivery.email, contact: delivery.phone }, modal: { ondismiss: () => { setPayBusy(false); setPayMessage('Payment cancelled. Your bag is still saved.'); } }, handler: async payment => {
        try {
          const verified = await fetch(API_BASE + '/functions/v1/store-api/verify-payment', { method: 'POST', headers, body: JSON.stringify({ razorpay_order_id: payment.razorpay_order_id, razorpay_payment_id: payment.razorpay_payment_id, razorpay_signature: payment.razorpay_signature }) });
          const result = await verified.json();
          if (!verified.ok || !result.verified) throw new Error(result.error || 'Payment verification failed.');
          writeItems([]); setBag(0); setItems([]); setPayMessage('Payment verified successfully. Thank you for your order.');
        } catch (error) { setPayMessage(error.message || 'Could not verify your payment. Please contact support before retrying.'); }
        finally { setPayBusy(false); }
      } });
      modal.on('payment.failed', event => { setPayBusy(false); setPayMessage(event.error?.description || 'Payment failed. Please try again.'); });
      modal.open();
    } catch (error) { setPayBusy(false); setPayMessage(error.message || 'Checkout could not be started. Please try again.'); }
  };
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
        {payMessage && <p className="nx-note" role="status">{payMessage}</p>}
        {bag > 0 && items.length > 0 && <form id="ny-delivery-form" className="nx-delivery-form" onSubmit={e => { e.preventDefault(); checkout(); }}>
          <strong>Delivery details</strong>
          <label>Full name<input autoComplete="name" required maxLength="120" value={delivery.name} onChange={e => setDelivery({ ...delivery, name: e.target.value })} /></label>
          <label>Email<input type="email" autoComplete="email" required maxLength="254" value={delivery.email} onChange={e => setDelivery({ ...delivery, email: e.target.value })} /></label>
          <label>Phone<input type="tel" autoComplete="tel" inputMode="tel" pattern="[+0-9 ()\-]{10,20}" required value={delivery.phone} onChange={e => setDelivery({ ...delivery, phone: e.target.value })} /></label>
          <label>Address line 1<input autoComplete="address-line1" required maxLength="200" value={delivery.line1} onChange={e => setDelivery({ ...delivery, line1: e.target.value })} /></label>
          <label>Address line 2<input autoComplete="address-line2" maxLength="200" value={delivery.line2} onChange={e => setDelivery({ ...delivery, line2: e.target.value })} /></label>
          <div className="nx-delivery-grid"><label>City<input autoComplete="address-level2" required maxLength="100" value={delivery.city} onChange={e => setDelivery({ ...delivery, city: e.target.value })} /></label><label>State<input autoComplete="address-level1" required maxLength="100" value={delivery.state} onChange={e => setDelivery({ ...delivery, state: e.target.value })} /></label></div>
          <label>PIN code<input autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" required maxLength="6" value={delivery.pincode} onChange={e => setDelivery({ ...delivery, pincode: e.target.value })} /></label>
          <button className="ny-btn dark" type="submit" disabled={payBusy || !items.length}>{payBusy ? 'Opening secure checkout…' : 'Pay securely'}</button>
        </form>}
      </aside>
    </div>
  );
}
