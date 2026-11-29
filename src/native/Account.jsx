import { addToBag } from './Shell.jsx';
import { useEffect, useState } from 'react';
import Shell from './Shell.jsx';
import useHead from './useHead.js';
import { T, LIVE, seoFor } from './siteContent.js';
import { PageArt } from './Editorial.jsx';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
const base = import.meta.env.VITE_SUPABASE_URL;
const pub = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
let fb;
async function sdk() {
  if (!fb) {
    const [{ initializeApp }, auth] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
    fb = { auth: auth.getAuth(initializeApp(cfg)), m: auth };
  }
  return fb;
}
const MSG_KEYS = { 'auth/invalid-credential': 'invalidCredential', 'auth/email-already-in-use': 'emailInUse', 'auth/weak-password': 'weakPassword', 'auth/invalid-email': 'invalidEmail', 'auth/too-many-requests': 'tooMany', 'auth/network-request-failed': 'network' };
const MSG = new Proxy({}, { get: (_, c) => MSG_KEYS[c] ? T('account.messages.' + MSG_KEYS[c]) : undefined });
async function api(path, token, opts = {}) {
  const r = await fetch(base + '/functions/v1/store-api' + path, { ...opts, headers: { 'Content-Type': 'application/json', apikey: pub, Authorization: 'Bearer ' + token } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || T('account.messages.generic'));
  return j;
}


// One sign-in page for both audiences. A team member's credentials are checked against the team
// auth first and the server confirms the CMS role before anything opens; everyone else is a customer.
async function tryAdmin(email, password) {
  let key = pub;
  if (!base) return false;
  if (!key) { try { key = (await (await fetch(base + '/functions/v1/store-api/config')).json())?.supabase?.anonKey || ''; } catch { /* none */ } }
  if (!key) return false;
  const { createClient } = await import('@supabase/supabase-js');
  const supa = createClient(base, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  const { data, error } = await supa.auth.signInWithPassword({ email, password });
  if (error || !data.session) return false;
  try {
    const r = await fetch(base + '/functions/v1/store-api/account/role', { headers: { Authorization: 'Bearer ' + data.session.access_token, apikey: key } });
    const j = r.ok ? await r.json() : null;
    if (j && j.is_admin) { window.location.assign('/admin'); return true; }
  } catch { /* fall through */ }
  await supa.auth.signOut();
  return false;
}

const inr = v => typeof v === 'number' ? 'INR ' + (v / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '';
const when = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const total = o => inr(o.total_paise ?? o.total ?? o.grand_total_paise);
function Home({ user, profile, orders, save, out }) {
  const [tab, setTab] = useState('orders');
  const [open, setOpen] = useState(null);
  const [detail, setDetail] = useState(null);
  const [addrs, setAddrs] = useState(null);
  const [wish, setWish] = useState(null);
  const [editing, setEditing] = useState(null);
  const [note, setNote] = useState('');
  const [again, setAgain] = useState(null);
  const reorder = async o => {
    try {
      const list = (await (await fetch(base + '/functions/v1/store-api/products', { headers: { apikey: pub } })).json()).products || [];
      const ok = [], gone = [];
      (o.items || []).forEach(i => { const p = list.find(x => x.id === i.product_id && x.is_active !== false); if (p) ok.push({ id: p.id, name: p.name, price_paise: p.price_paise, quantity: i.quantity }); else gone.push(i.name || 'An item'); });
      if (ok.length) addToBag(ok);
      setAgain({ id: o.id, msg: (ok.length ? T('account.messages.addedPrefix') + ok.map(x => x.quantity + ' x ' + x.name).join(', ') + '. ' : T('account.messages.nothingAdded')) + (gone.length ? T('account.messages.unavailablePrefix') + gone.join(', ') + '. ' : '') + T('account.messages.bagNote') });
    } catch { setAgain({ id: o.id, msg: T('account.messages.loadFailed') }); }
  };
  const call = async (path, opts) => api(path, await user.getIdToken(), opts);
  useEffect(() => { call('/account/addresses').then(r => setAddrs(r.addresses)).catch(() => setAddrs([])); call('/account/wishlist').then(r => setWish(r.items)).catch(() => setWish([])); }, [user]); // eslint-disable-line
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('save');
    if (!q) return;
    (async () => {
      try {
        const list = (await (await fetch(base + '/functions/v1/store-api/products', { headers: { apikey: pub } })).json()).products || [];
        const pr = list.find(x => x.slug === q);
        if (!pr) { setNote(T('account.messages.productMissing')); return; }
        await call('/account/wishlist', { method: 'POST', body: JSON.stringify({ product_id: pr.id }) });
        setWish((await call('/account/wishlist')).items); setTab('wishlist'); window.history.replaceState(null, '', '/account');
      } catch (x) { setNote(x.message); }
    })();
  }, [user]); // eslint-disable-line
  const show = async id => { if (open === id) { setOpen(null); return; } setOpen(id); setDetail(null); try { setDetail(await call('/account/orders/' + id)); } catch (e) { setNote(e.message); } };
  const saveAddr = async e => {
    e.preventDefault(); setNote('');
    const f = Object.fromEntries(new FormData(e.target)); f.is_default = !!f.is_default;
    try {
      const r = editing && editing.id ? await call('/account/addresses/' + editing.id, { method: 'PATCH', body: JSON.stringify(f) }) : await call('/account/addresses', { method: 'POST', body: JSON.stringify(f) });
      void r; setAddrs((await call('/account/addresses')).addresses); setEditing(null);
    } catch (x) { setNote(x.message); }
  };
  const delAddr = async id => { try { await call('/account/addresses/' + id, { method: 'DELETE' }); setAddrs(a => a.filter(x => x.id !== id)); } catch (x) { setNote(x.message); } };
  const unsave = async id => { try { await call('/account/wishlist/' + id, { method: 'DELETE' }); setWish(w => w.filter(x => x.product_id !== id)); } catch (x) { setNote(x.message); } };
  const TABS = ['orders', 'addresses', 'wishlist', 'details'].map((k, i) => [k, LIVE.ui.account.tabs[i]]);
  return <>
    <div className="ac-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setNote(''); }}>{l}</button>)}</div>
    {note && <p className="ed-formnote" role="alert">{note}</p>}
    {tab === 'orders' && <section className="ac-pane">
      {orders === null && <p>Loading your orders.</p>}
      {orders && !orders.length && <p>{T('account.ordersEmpty')}</p>}
      {orders && orders.map(o => <div key={o.id} className="ac-row">
        <button type="button" className="ac-head" onClick={() => show(o.id)} aria-expanded={open === o.id}><strong>{o.number}</strong><span>{when(o.created_at)}</span><span>{total(o)}</span><span className="ac-st">{o.status}</span></button>
        {open === o.id && <div className="ac-detail">{!detail ? <p>Loading.</p> : <>
          <ul>{(detail.order.items || []).map((i, k) => <li key={k}>{(i.name || 'Item')} x {i.quantity}{i.unit_price_paise ? ' · ' + inr(i.unit_price_paise) : ''}</li>)}</ul>
          <p>Payment: {detail.order.payment_status}. Status: {detail.order.status}.</p>
          {detail.order.shipping_address && <p>Delivery to {[detail.order.shipping_address.line1, detail.order.shipping_address.city, detail.order.shipping_address.postal_code].filter(Boolean).join(', ')}.</p>}
          {detail.fulfillments.length ? detail.fulfillments.map((f, k) => <p key={k}>Shipment {f.status}{f.carrier ? ' with ' + f.carrier : ''}{f.tracking_number ? ', tracking ' + f.tracking_number : ''}{f.tracking_url && <> · <a href={f.tracking_url} rel="noopener noreferrer">Track</a></>}.</p>) : (detail.order.carrier || detail.order.tracking_number || detail.order.tracking_url) ? <p>Shipping{detail.order.carrier ? ' with ' + detail.order.carrier : ''}{detail.order.tracking_number ? ', tracking ' + detail.order.tracking_number : ''}{/^https:\/\//i.test(detail.order.tracking_url || '') && <> · <a href={detail.order.tracking_url} rel="noopener noreferrer">Track</a></>}.</p> : <p>No shipment has been recorded for this order yet.</p>}
          <button type="button" className="ed-link" onClick={() => reorder(detail.order)}>{T('account.buyAgain')}</button>
          {again && again.id === detail.order.id && <p className="ed-formnote" role="status">{again.msg} <a href="#bag" onClick={e => { e.preventDefault(); document.querySelector('.sd-bagbtn')?.click(); }}>Review your bag</a></p>}
        </>}</div>}
      </div>)}
    </section>}
    {tab === 'addresses' && <section className="ac-pane">
      {addrs === null && <p>Loading your addresses.</p>}
      {addrs && !addrs.length && !editing && <p>{T('account.addressesEmpty')}</p>}
      {addrs && addrs.map(a => <div key={a.id} className="ac-row ac-addr"><div><strong>{a.label || a.full_name || 'Address'}</strong>{a.is_default && <span className="ac-st">Default</span>}<br />{[a.full_name, a.line1, a.line2, a.city, a.state, a.postal_code, a.country].filter(Boolean).join(', ')}{a.phone ? ' · ' + a.phone : ''}</div><div className="ac-act"><button type="button" className="ed-link" onClick={() => setEditing(a)}>Edit</button><button type="button" className="ed-link" onClick={() => delAddr(a.id)}>Remove</button></div></div>)}
      {!editing && <button type="button" className="ed-btn ac-add" onClick={() => setEditing({})}>{T('account.addAddress')}</button>}
      {editing && <form className="ed-form" onSubmit={saveAddr} key={editing.id || 'new'}>
        <label>Label<input name="label" defaultValue={editing.label || ''} maxLength="40" placeholder={T('account.messages.labelPlaceholder')} /></label>
        <label>Full name<input name="full_name" defaultValue={editing.full_name || ''} maxLength="120" autoComplete="name" /></label>
        <label>Phone<input name="phone" defaultValue={editing.phone || ''} maxLength="20" autoComplete="tel" /></label>
        <label>Address line 1<input name="line1" required defaultValue={editing.line1 || ''} maxLength="200" autoComplete="address-line1" /></label>
        <label>Address line 2<input name="line2" defaultValue={editing.line2 || ''} maxLength="200" autoComplete="address-line2" /></label>
        <label>City<input name="city" required defaultValue={editing.city || ''} maxLength="80" autoComplete="address-level2" /></label>
        <label>State<input name="state" required defaultValue={editing.state || ''} maxLength="80" autoComplete="address-level1" /></label>
        <label>PIN code<input name="postal_code" required defaultValue={editing.postal_code || ''} maxLength="12" autoComplete="postal-code" /></label>
        <label className="ac-chk"><input type="checkbox" name="is_default" defaultChecked={!!editing.is_default} />Use as my default address</label>
        <div className="ac-act"><button className="ed-btn" type="submit">Save address</button><button type="button" className="ed-link" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>}
    </section>}
    {tab === 'wishlist' && <section className="ac-pane">
      {wish === null && <p>Loading your wishlist.</p>}
      {wish && !wish.length && <p>{T('account.wishlistEmpty')}</p>}
      {wish && wish.map(w => <div key={w.product_id} className="ac-row ac-addr"><div><strong>{w.name}</strong><br />{inr(w.price_paise)} · saved {when(w.added_at)}</div><div className="ac-act"><a className="ed-link" href="/products">View</a><button type="button" className="ed-link" onClick={() => unsave(w.product_id)}>Remove</button></div></div>)}
    </section>}
    {tab === 'details' && <section className="ac-pane">
      <form className="ed-form" onSubmit={save} key={profile ? profile.id : 'x'}>
        <label>{T('account.emailLabel')}<input value={user.email || ''} readOnly /></label>
        <label>Name<input name="name" defaultValue={profile ? profile.name : ''} maxLength="120" autoComplete="name" /></label>
        <label>Phone<input name="phone" defaultValue={profile ? profile.phone : ''} maxLength="20" autoComplete="tel" /></label>
        <button className="ed-btn" type="submit">{T('account.saveDetails')}</button>
      </form>
    </section>}
    <div className="ed-end"><button type="button" className="ed-link" onClick={out}>{T('account.signOut')}</button></div>
  </>;
}

export function AccountV2(p) {
  useHead({ title: seoFor('account').title, description: seoFor('account').description, path: '/account' });
  const live = !!(cfg.apiKey && cfg.projectId && base);
  const [user, setUser] = useState(undefined);
  const [mode, setMode] = useState('in');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (!live) { setUser(null); return; }
    let off = () => {};
    sdk().then(({ auth, m }) => { off = m.onAuthStateChanged(auth, u => { try { localStorage.setItem('ny-in', u ? '1' : '0'); } catch { /* ignore */ } setUser(u || null); }); }).catch(() => setUser(null));
    return () => off();
  }, [live]);

  useEffect(() => {
    if (!user) { setProfile(null); setOrders(null); return; }
    let gone = false;
    user.getIdToken().then(async t => {
      const [me, o] = await Promise.all([api('/account/me', t), api('/account/orders', t)]);
      if (!gone) { setProfile(me.customer); setOrders(o.orders); }
    }).catch(e => !gone && setErr(e.message));
    return () => { gone = true; };
  }, [user]);

  const submit = async e => {
    e.preventDefault(); setErr(''); setMsg('');
    const f = new FormData(e.target); const email = f.get('email'), password = f.get('password');
    try {
      if (mode === 'in' && await tryAdmin(email, password)) return;
      const { auth, m } = await sdk();
      if (mode === 'up') await m.createUserWithEmailAndPassword(auth, email, password);
      else await m.signInWithEmailAndPassword(auth, email, password);
    } catch (x) { setErr(MSG[x.code] || T('account.messages.signInFailed')); }
  };
  const reset = async () => {
    const el = document.querySelector('.ed-form input[name=email]'); setErr(''); setMsg('');
    if (!el || !el.value) { setErr(T('account.messages.enterEmail')); return; }
    try { const { auth, m } = await sdk(); await m.sendPasswordResetEmail(auth, el.value); } catch { /* same answer either way */ }
    setMsg(T('account.messages.resetSent'));
  };
  const save = async e => {
    e.preventDefault(); setErr(''); setMsg('');
    const f = new FormData(e.target);
    try { const t = await user.getIdToken(); const r = await api('/account/me', t, { method: 'PATCH', body: JSON.stringify({ name: f.get('name'), phone: f.get('phone') }) }); setProfile(r.customer); setMsg(T('account.messages.detailsSaved')); }
    catch (x) { setErr(x.message); }
  };
  const out = async () => { const { auth, m } = await sdk(); await m.signOut(auth); setMode('in'); setMsg(T('account.messages.signedOut')); };

  return <Shell {...p}><main id="main" className="ed"><article className="ed-art ed-contact">
    <span className="ed-tg dark">{T('account.tag')}</span><h1>{T('account.title')}</h1>
    <p className="ed-intro">{T('account.intro')}</p>
    <div className="ed-arthero" style={{ backgroundImage: 'url(/pg-account.jpg)' }} role="img" aria-label="A wooden peg rail on a sage green wall with a linen cloth and a canvas tote" />
    {!live && <p className="ed-intro">Sign-in is not available on this build.</p>}
    {live && user === undefined && <p className="ed-intro">Checking your session.</p>}
    <PageArt k="account" part="a" />
    {live && user === null && <form className="ed-form" onSubmit={submit}>
      <label>{T('account.emailLabel')}<input name="email" type="email" required autoComplete="email" /></label>
      <label>{T('account.passwordLabel')}<input name="password" type="password" required minLength="8" autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></label>
      <button className="ed-btn" type="submit">{mode === 'up' ? T('account.createButton') : T('account.signInButton')}</button>
      <p className="ed-formnote"><button type="button" className="ed-link" onClick={() => { setMode(mode === 'up' ? 'in' : 'up'); setErr(''); setMsg(''); }}>{mode === 'up' ? T('account.haveAccount') : T('account.createLink')}</button>{mode === 'in' && <> &middot; <button type="button" className="ed-link" onClick={reset}>{T('account.forgot')}</button></>}</p>
    </form>}
    {live && user && <Home user={user} profile={profile} orders={orders} save={save} out={out} />}
    {msg && <p className="ed-formnote" role="status">{msg}</p>}
    {err && <p className="ed-formnote" role="alert">{err}</p>}
    <div className="ed-end"><a href={T('account.privacyLink')}>{T('account.privacyLabel')}</a><a href={T('account.contactLink')}>{T('account.contactLabel')}</a></div>
  </article></main></Shell>;
}
