import { INFO as INFO2, QUALITY as Q2, STORY as ST2 } from './copy.js';
import { useState } from 'react';
import Shell from './Shell.jsx';
import useHead from './useHead.js';
import { articles } from './ed-data.js';
import './editorial.css';

const IMG = {
  'the-evening-transition': { card: '/ed-bed.jpg', hero: '/ed-bedside.jpg' },
  'inside-circaden': { card: '/assets/circaden-open-box.png', hero: '/assets/circaden-open-box.png' },
  'understanding-transparency': { card: '/ed-window.jpg', hero: '/ed-window.jpg' },
};
const A = Object.fromEntries(articles.map(a => [a.slug, a]));

export function Journal(p) {
  useHead({ title: 'Journal | NextYou Circaden', description: 'Notes on evening rituals, the Circaden formulation, and how to read product information with care.', path: '/journal' });
  const cats = ['All', 'Rituals', 'Formulation', 'Quality'];
  const [cat, setCat] = useState('All');
  const list = articles.filter(a => cat === 'All' || a.category === cat);
  const lead = list;
  const rest = [];
  return <Shell {...p}><main id="main" className="ed">
    <div className="ed-strip" role="tablist" aria-label="Topics"><b>Journal</b>{cats.map(c => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
    {lead.length > 0 && <div className="ed-lead">{lead.map(a => <a key={a.slug} href={'/journal/' + a.slug} className="ed-story" style={{ backgroundImage: `url(${IMG[a.slug].card})` }} aria-label={a.title}><div><span className="ed-tg">{a.category}</span><h2>{a.title}</h2><span className="ed-tg">{a.minutes}</span></div></a>)}</div>}
    {rest.length > 0 && <><h2 className="ed-s">{rest[0].category}</h2><div className="ed-row">{rest.map(a => <a key={a.slug} href={'/journal/' + a.slug} className="ed-cardj"><div className="ed-im ed-contain" style={{ backgroundImage: `url(${IMG[a.slug].card})` }} role="img" aria-label={a.imageAlt} /><div className="ed-meta">{a.category} · {a.minutes}</div><h3>{a.title}</h3><p>{a.intro}</p></a>)}</div></>}
  </main></Shell>;
}

export function Article({ slug, ...p }) {
  const a = A[slug];
  useHead({ title: a.title + ' | NextYou Journal', description: a.intro, path: '/journal/' + slug });
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <a className="ed-back" href="/journal">All stories</a>
    <span className="ed-tg dark">{a.category}</span>
    <h1>{a.title}</h1>
    <div className="ed-by">Written by NextYou Editorial · {a.minutes}</div>
    <p className="ed-intro">{a.intro}</p>
    <div className={'ed-arthero' + (IMG[slug].hero.endsWith('png') ? ' ed-contain' : '')} style={{ backgroundImage: `url(${IMG[slug].hero})` }} role="img" aria-label={a.imageAlt} />
    {a.imageNote && <p className="ed-note">{a.imageNote}</p>}
    <nav className="ed-toc" aria-label="Contents"><b>Contents</b>{a.sections.map(([h]) => <a key={h} href={'#' + h.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>{h}</a>)}</nav>
    {a.sections.map(([h, t]) => <section key={h} id={h.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="ed-two"><h3>{h}</h3><p>{t}</p></section>)}
    {a.sources && <section className="ed-src"><h3>Sources</h3><ol>{a.sources.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ol></section>}
    <div className="ed-end"><a className="ed-btn" href="/products/circaden">Explore Circaden</a><a href="/quality">Read about quality and testing</a></div>
  </article></main></Shell>;
}

const INFO = INFO2;
export function Info({ path, ...p }) {
  const d = INFO[path];
  useHead({ title: d.title.replace(/\.$/, '') + ' | NextYou', description: d.intro, path });
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">{d.tag}</span><h1>{d.title}</h1>
    <p className="ed-intro">{d.intro}</p>
    <div className="ed-rows">{d.rows.map(([h, t], i) => <section key={h} className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {h}</h3><p>{t}</p></section>)}</div>
    {d.policy && <p className="ed-review">Review only: these are proposed terms and need owner approval before launch. This line will not appear on the live site.</p>}
    <div className="ed-end"><a href={d.link[0]}>{d.link[1]}</a><a href="/contact">Contact us</a></div>
  </article></main></Shell>;
}

export function Story(p) {
  useHead({ title: 'Our story | NextYou', description: 'NextYou starts with a simple idea: make room for considered choices that can fit into real life.', path: '/story' });
  const R = ST2;
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">Our story</span><h1>Better nights, written plainly.</h1>
    <p className="ed-intro">NextYou starts with a simple idea: small, repeatable choices make better evenings. Circaden is our first product, built for the hour before bed.</p>
    <div className="ed-arthero" style={{ backgroundImage: 'url(/ed-capsule.jpg)' }} role="img" aria-label="Two capsules on a small ceramic dish" />
    {R.map(([k, h, t], i) => <section key={k} className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {k}</h3><div><h4>{h}</h4><p>{t}</p></div></section>)}
    <div className="ed-end"><a className="ed-btn" href="/products/circaden">Meet Circaden</a><a href="/science">Explore the formulation</a><a href="/journal">Read the journal</a></div>
  </article></main></Shell>;
}

const NS = t => /^\[.*\]$/.test(t) ? [true, t.slice(1, -1)] : [false, t];
const ACCESS_FIX = t => t.replace('The 360 product view is a placeholder. A full', 'A full');
function Plain({ tag, title, intro, rows, links, head, p, review }) {
  useHead(head);
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">{tag}</span><h1>{title}</h1>
    {intro && <p className="ed-intro">{intro}</p>}
    <div className="ed-rows">{rows.map(([h, t], i) => { const [ns, txt] = NS(ACCESS_FIX(t)); return <section key={h} className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {h}</h3><p>{ns && <span className="ed-chip">Not supplied yet</span>}{txt}</p></section>; })}</div>
    {review && <p className="ed-review">Review only: this is proposed text and needs owner and legal approval before launch. This line will not appear on the live site.</p>}
    <div className="ed-end">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
  </article></main></Shell>;
}
export function LegalV2({ k, LEGAL, ...p }) {
  const [t, s] = LEGAL[k];
  return <Plain p={p} review={k !== 'access'} tag={{ terms: 'Legal', privacy: 'Legal', access: 'Accessibility' }[k]} title={t + '.'} rows={s} links={[['/terms-conditions', 'Terms'], ['/privacy-policy', 'Privacy'], ['/accessibility', 'Accessibility'], ['/contact', 'Contact']]} head={{ title: t + ' | NextYou', description: t + ' for the NextYou Circaden website.', path: location.pathname }} />;
}
export function QualityV2({ c, ...p }) {
  return <Plain p={p} tag="Quality" title={Q2.title} intro={Q2.intro} rows={Q2.rows}
    links={[['/journal/understanding-transparency', 'How to read a supplement label'], ['/faq', 'Help']]} head={{ title: 'Quality | NextYou Circaden', description: 'How to read the Circaden label and how NextYou presents quality documents.', path: '/quality' }} />;
}
export function ContactV2(p) {
  useHead({ title: 'Contact | NextYou', description: 'Write to NextYou.', path: '/contact' });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const base = import.meta.env.VITE_SUPABASE_URL;
  const live = import.meta.env.VITE_CMS_CONTENT === '1' && !!base;
  const submit = async (e) => {
    e.preventDefault();
    if (!live) { setSent(true); return; }
    const f = new FormData(e.target); setErr('');
    try {
      const r = await fetch(base + '/functions/v1/store-api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '' }, body: JSON.stringify({ name: f.get('name'), email: f.get('email'), subject: f.get('subject'), message: f.get('message'), website: f.get('website') || '' }) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Something went wrong');
      e.target.reset(); setSent(true);
    } catch (x) { setErr(x.message + '. Please try again.'); }
  };
  const SUBJ = ['Product or ingredient question', 'Delivery question', 'Returns question', 'Account or privacy question', 'Something else'];
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art ed-contact">
    <span className="ed-tg dark">Contact</span><h1>Write to us.</h1>
    <p className="ed-intro">Questions about Circaden, an order or your privacy: write to us and include the product name if it helps.</p>
    <form className="ed-form" onSubmit={submit}>
      <label>Full name<input name="name" required autoComplete="name" maxLength="120" /></label><input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <label>Email<input name="email" required type="email" autoComplete="email" /></label>
      <label>Subject<select name="subject" required defaultValue=""><option value="" disabled>Select a subject</option>{SUBJ.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Message<textarea name="message" required maxLength="4000" rows="5" placeholder="What would you like to ask?" /></label>
      <button className="ed-btn" type="submit">Send</button>
      {sent && <p className="ed-formnote" role="status">{live ? 'Thank you. We have your message and will reply by email.' : 'Review build: this form is not connected to an inbox, so nothing was sent.'}</p>}
      {err && <p className="ed-formnote" role="alert">{err}</p>}
    </form>
    {!live && <p className="ed-review">Review only: Send is a design placeholder until a support inbox is connected. This line will not appear on the live site.</p>}
  </article></main></Shell>;
}
export function FaqV2({ rows, ...p }) {
  useHead({ title: 'Help | NextYou Circaden', description: 'Answers about Circaden, delivery, returns and quality.', path: '/faq' });
  const [q, setQ] = useState('');
  const shown = rows.filter(([a, b]) => (a + ' ' + b).toLowerCase().includes(q.trim().toLowerCase()));
  const TOP = [['The product', 'What is in Circaden and how a serving works.', '/products/circaden'], ['Ingredients', 'The three named ingredients, one by one.', '/journal/inside-circaden'], ['Delivery', 'Shipping and tracking.', '/shipping'], ['Returns', 'Returns and refunds.', '/returns'], ['Quality', 'Documents and testing.', '/quality'], ['Your account', 'Bag, orders and privacy.', '/account']];
  return <Shell {...p}><main id="main" className="ed">
    <section className="ed-hub"><h1>Need help? Start here.</h1><label className="ed-search"><span className="sr">Search questions</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search questions" /></label></section>
    <article className="ed-art">
      <h2 className="ed-s">Browse by topic</h2>
      <div className="ed-cards">{TOP.map(([t, d, u]) => <a key={t} href={u} className="ed-card"><b>{t}</b><span>{d}</span></a>)}</div>
      <h2 className="ed-s">Common questions</h2>
      <div className="ed-rows">{shown.map(([a, b]) => <details key={a} className="ed-q"><summary><span>{a}</span><i aria-hidden="true">+</i></summary><p>{b}</p></details>)}{shown.length === 0 && <p className="ed-none">Nothing matches that search. Try a shorter word, or write to us from the contact page.</p>}</div>
      <div className="ed-end"><a className="ed-btn" href="/contact">Contact us</a><a href="/products/circaden">Circaden</a></div>
    </article></main></Shell>;
}
