import { INFO as INFO2, QUALITY as Q2, STORY as ST2 } from './copy.js';
import { useState, useEffect } from 'react';
import Shell from './Shell.jsx';
import useHead from './useHead.js';
import { T, LIVE, seoFor } from './siteContent.js';
export const PageArt = ({ k, part }) => { let r = (LIVE.pageart && LIVE.pageart[k]) || []; if (typeof part === 'number') r = r.slice(part, part + 1); else if (part === 'a') r = r.slice(0, 1); else if (part === 'b') r = r.slice(1); return r.length ? <div className={'ed-art2 n' + r.length}>{r.map((x, i) => <figure key={i}><img src={x.image} alt={x.alt} loading="lazy" decoding="async" /><figcaption>{x.caption}</figcaption></figure>)}</div> : null; };
import { articles } from './ed-data.js';
import './editorial.css';

const IMG = new Proxy({}, { get: (_, slug) => { const a = articles.find(x => x.slug === slug) || {}; return { card: a.image, hero: a.image, alt: a.imageAlt || '' }; } });

export function Journal(p) {
  useHead({ title: seoFor('journal').title, description: seoFor('journal').description, path: '/journal' });
  const cats = LIVE.ui.journal.categories;
  const [cat, setCat] = useState('All');
  const list = articles.filter(a => cat === 'All' || a.category === cat);
  const lead = list;
  const rest = [];
  return <Shell {...p}><main id="main" className="ed">
    <div className="ed-strip" role="tablist" aria-label={T('journal.topicsLabel')}><b>{T('journal.title')}</b>{cats.map(c => <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
    {lead.length > 0 && <><div className="ed-lead">{lead.slice(0, 2).map(a => <a key={a.slug} href={'/journal/' + a.slug} className="ed-story" style={{ backgroundImage: `url(${IMG[a.slug].card})` }} aria-label={a.title}><div><span className="ed-tg">{a.category}</span><h2>{a.title}</h2><span className="ed-tg">{a.minutes}</span></div></a>)}</div><div className="ed-lead">{lead.slice(2).map(a => <a key={a.slug} href={'/journal/' + a.slug} className="ed-story" style={{ backgroundImage: `url(${IMG[a.slug].card})` }} aria-label={a.title}><div><span className="ed-tg">{a.category}</span><h2>{a.title}</h2><span className="ed-tg">{a.minutes}</span></div></a>)}</div></>}
    {rest.length > 0 && <><h2 className="ed-s">{rest[0].category}</h2><div className="ed-row">{rest.map(a => <a key={a.slug} href={'/journal/' + a.slug} className="ed-cardj"><div className="ed-im ed-contain" style={{ backgroundImage: `url(${IMG[a.slug].card})` }} role="img" aria-label={IMG[a.slug].alt} /><div className="ed-meta">{a.category} · {a.minutes}</div><h3>{a.title}</h3><p>{a.intro}</p></a>)}</div></>}
  </main></Shell>;
}

const ARTFIG = { 'the-evening-transition': 0, 'inside-circaden': 1 };
export function Article({ slug, ...p }) {
  const a = articles.find(x => x.slug === slug);
  useHead(a ? { title: a.title + ' | NextYou Journal', description: a.intro, path: '/journal/' + slug } : { title: seoFor('journal').title, description: seoFor('journal').description, path: '/journal' });
  if (!a) return <Journal {...p} />;
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <a className="ed-back" href="/journal">{T('journal.backLabel')}</a>
    <span className="ed-tg dark">{a.category}</span>
    <h1>{a.title}</h1>
    <div className="ed-by">{T('journal.byline')} · {a.minutes}</div>
    <p className="ed-intro">{a.intro}</p>
    <div className={'ed-arthero' + (IMG[slug].hero.endsWith('png') ? ' ed-contain' : '')} style={{ backgroundImage: `url(${IMG[slug].hero})` }} role="img" aria-label={IMG[slug].alt} />
    <nav className="ed-toc" aria-label={T('journal.contentsLabel')}><b>{T('journal.contentsLabel')}</b>{a.sections.map(([h]) => <a key={h} href={'#' + h.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>{h}</a>)}</nav>
    {a.sections.map(([h, t], si) => <div key={h} style={{ display: 'contents' }}><section id={h.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="ed-two"><h3>{h}</h3><p>{t}</p></section>{si === 1 && ARTFIG[slug] !== undefined && <PageArt k="journal" part={ARTFIG[slug]} />}</div>)}
    {a.sources && <section className="ed-src"><h3>{T('journal.sourcesHeading')}</h3><ol>{a.sources.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ol></section>}
    <div className="ed-end"><a className="ed-btn" href={T('journal.exploreLink')}>{T('journal.exploreButton')}</a><a href={T('journal.qualityLink')}>{T('journal.qualityLinkLabel')}</a></div>
  </article></main></Shell>;
}

const INFO = INFO2;
const HERO = {
  '/shipping': ['/pg-shipping.jpg', 'A kraft paper parcel tied with twine on a wooden table beside a green plant'],
  '/returns': ['/pg-returns.jpg', 'An open cardboard box with cream tissue paper and a sprig of leaves'],
  '/track-order': ['/pg-track.jpg', 'A potted olive tree and a woven basket beside a wooden door in morning light'],
};
const Hero = ({ h }) => h ? <div className="ed-arthero" style={{ backgroundImage: `url(${h[0]})` }} role="img" aria-label={h[1]} /> : null;
export function Info({ path, ...p }) {
  const d = INFO[path];
  useHead({ title: d.title.replace(/\.$/, '') + ' | NextYou', description: d.intro, path });
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">{d.tag}</span><h1>{d.title}</h1>
    <p className="ed-intro">{d.intro}</p>
    <Hero h={HERO[path]} />
    {(() => { const ak = path === '/track-order' ? 'track' : path.slice(1), sec = ([h, t], i) => <section key={h} className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {h}</h3><p>{t}</p></section>, cut = Math.min(2, d.rows.length); return <><div className="ed-rows">{d.rows.slice(0, cut).map((r, i) => sec(r, i))}</div><PageArt k={ak} part="a" /><div className="ed-rows">{d.rows.slice(cut).map((r, i) => sec(r, i + cut))}</div><PageArt k={ak} part="b" /></>; })()}
    <div className="ed-end"><a href={d.link[0]}>{d.link[1]}</a><a href={T('info.contactLink')}>{T('info.contactLabel')}</a></div>
  </article></main></Shell>;
}

export function Story(p) {
  useHead({ title: seoFor('story').title, description: seoFor('story').description, path: '/story' });
  const R = ST2;
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">{T('story.tag')}</span><h1>{T('story.title')}</h1>
    <p className="ed-intro">{T('story.intro')}</p>
    <div className="ed-arthero" style={{ backgroundImage: 'url(/story-lake.jpg)' }} role="img" aria-label="A still lake with low mist and pine trees under a soft lilac dusk sky" />
    {R.map(([k, h, t], i) => <div key={k} style={{ display: 'contents' }}><section className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {k}</h3><div><h4>{h}</h4><p>{t}</p></div></section>{i === 1 && <PageArt k="story" part="a" />}{i === Math.max(2, R.length - 2) && <PageArt k="story" part="b" />}</div>)}
    <div className="ed-end"><a className="ed-btn" href={T('story.primaryLink')}>{T('story.primaryButton')}</a><a href={T('story.link2')}>{T('story.link2Label')}</a><a href={T('story.link3')}>{T('story.link3Label')}</a></div>
  </article></main></Shell>;
}

const NS = t => /^\[.*\]$/.test(t) ? [true, t.slice(1, -1)] : [false, t];
const ACCESS_FIX = t => t.replace('The 360 product view is a placeholder. A full', 'A full');
function Plain({ tag, title, intro, rows, links, head, p, review, img, art }) {
  useHead(head);
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art">
    <span className="ed-tg dark">{tag}</span><h1>{title}</h1>
    {intro && <p className="ed-intro">{intro}</p>}
    {img && <div className="ed-arthero" style={{ backgroundImage: `url(${img[0]})` }} role="img" aria-label={img[1]} />}
    {(() => { const f = ([h, t], i) => { const [ns, txt] = NS(ACCESS_FIX(t)); return <section key={h} className="ed-two"><h3><span>{String(i + 1).padStart(2, '0')}</span> {h}</h3><p>{ns && <span className="ed-chip">Not supplied yet</span>}{txt}</p></section>; }, c1 = art ? Math.min(3, rows.length) : rows.length, c2 = art ? Math.max(c1, rows.length - 2) : rows.length; return <><div className="ed-rows">{rows.slice(0, c1).map((r, i) => f(r, i))}</div>{art && <PageArt k={art} part="a" />}{c2 > c1 && <div className="ed-rows">{rows.slice(c1, c2).map((r, i) => f(r, i + c1))}</div>}{art && c2 < rows.length && <PageArt k={art} part="b" />}{c2 < rows.length && <div className="ed-rows">{rows.slice(c2).map((r, i) => f(r, i + c2))}</div>}</>; })()}
    <div className="ed-end">{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
  </article></main></Shell>;
}
export function LegalV2({ k, LEGAL, ...p }) {
  const [t, s] = LEGAL[k];
  return <Plain p={p} review={k !== 'access'} tag={{ terms: T('legal.tagLegal'), privacy: T('legal.tagLegal'), access: T('legal.tagAccess') }[k]} title={t + '.'} rows={s} links={LIVE.ui.legal.links} head={{ title: t + ' | NextYou', description: t + ' ' + T('legal.descriptionSuffix'), path: location.pathname }} />;
}
export function QualityV2({ c, ...p }) {
  return <Plain p={p} art="quality" img={['/quality-notebook.jpg', 'An open blank notebook, a fountain pen and a glass jar of water on pale linen']} tag={T('quality.tag')} title={Q2.title} intro={Q2.intro} rows={Q2.rows}
    links={LIVE.ui.quality.links} head={{ title: seoFor('quality').title, description: seoFor('quality').description, path: '/quality' }} />;
}
export function ContactV2(p) {
  useHead({ title: seoFor('contact').title, description: seoFor('contact').description, path: '/contact' });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [care, setCare] = useState(null);
  const base = import.meta.env.VITE_SUPABASE_URL;
  useEffect(() => { if (!base) return; fetch(base + '/functions/v1/store-api/config').then(r => r.ok ? r.json() : null).then(c => { const s = c && c.settings; if (s && (s.support_email || s.support_phone || s.business_address)) setCare(s); }).catch(() => {}); }, [base]);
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
  const SUBJ = LIVE.ui.contact.subjects;
  return <Shell {...p}><main id="main" className="ed"><article className="ed-art ed-contact">
    <span className="ed-tg dark">{T('contact.tag')}</span><h1>{T('contact.title')}</h1>
    <p className="ed-intro">{T('contact.intro')}</p>
    <Hero h={['/pg-contact.jpg', 'A wooden desk by a sunlit window with a blank notepad, a mug and a green plant']} />
    <PageArt k="contact" part="a" />
    <form className="ed-form" onSubmit={submit}>
      <label>{T('contact.nameLabel')}<input name="name" required autoComplete="name" maxLength="120" /></label><input name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <label>{T('contact.emailLabel')}<input name="email" required type="email" autoComplete="email" /></label>
      <label>{T('contact.subjectLabel')}<select name="subject" required defaultValue=""><option value="" disabled>{T('contact.subjectPlaceholder')}</option>{SUBJ.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>{T('contact.messageLabel')}<textarea name="message" required maxLength="4000" rows="5" placeholder={T('contact.messagePlaceholder')} /></label>
      <button className="ed-btn" type="submit">{T('contact.send')}</button>
      {sent && <p className="ed-formnote" role="status">{live ? T('contact.thanks') : 'Review build: this form is not connected to an inbox, so nothing was sent.'}</p>}
      {err && <p className="ed-formnote" role="alert">{err}</p>}
    </form>
    {care && <div className="ed-care" data-care><h2>{care.business_name || care.store_name || 'NextYou'}</h2>{care.support_email && <p><a href={'mailto:' + care.support_email}>{care.support_email}</a></p>}{care.support_phone && <p><a href={'tel:' + care.support_phone}>{care.support_phone}</a></p>}{care.business_address && <p style={{ whiteSpace: 'pre-line' }}>{care.business_address}</p>}</div>}
  </article></main></Shell>;
}
export function FaqV2({ rows, ...p }) {
  useHead({ title: seoFor('faq').title, description: seoFor('faq').description, path: '/faq' });
  const [q, setQ] = useState('');
  const shown = rows.filter(([a, b]) => (a + ' ' + b).toLowerCase().includes(q.trim().toLowerCase()));
  const TOP = LIVE.ui.faq.topics;
  return <Shell {...p}><main id="main" className="ed">
    <section className="ed-hub"><h1>{T('faq.title')}</h1><label className="ed-search"><span className="sr">{T('faq.searchLabel')}</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={T('faq.searchPlaceholder')} /></label></section>
    <article className="ed-art">
      <Hero h={['/pg-faq.jpg', 'Two linen armchairs facing each other beside a sunlit window']} />
      <h2 className="ed-s">{T('faq.browseHeading')}</h2>
      <div className="ed-cards">{TOP.map(([t, d, u]) => <a key={t} href={u} className="ed-card"><b>{t}</b><span>{d}</span></a>)}</div>
      <h2 className="ed-s">{T('faq.commonHeading')}</h2>
      <div className="ed-rows">{shown.map(([a, b], qi) => <div key={a} style={{ display: 'contents' }}><details className="ed-q"><summary><span>{a}</span><i aria-hidden="true">+</i></summary><p>{b}</p></details>{qi === 2 && <PageArt k="faq" part="a" />}</div>)}{shown.length === 0 && <p className="ed-none">{T('faq.none')}</p>}</div>
      <div className="ed-end"><a className="ed-btn" href={T('faq.contactLink')}>{T('faq.contactButton')}</a><a href={T('faq.productLink')}>{T('faq.productLabel')}</a></div>
    </article></main></Shell>;
}
