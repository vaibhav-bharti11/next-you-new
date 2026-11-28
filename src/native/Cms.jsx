import { useState } from 'react';
import { DEFAULTS, save, reset } from './content.js';
import './native.css';

export default function Cms({ c }) {
  const [d, setD] = useState(c);
  const [msg, setMsg] = useState('');
  const set = (k, v) => setD({ ...d, [k]: v });
  const field = (k, label, area) => (
    <label className="cm-f"><span>{label}</span>
      {area ? <textarea rows="3" value={d[k]} onChange={e => set(k, e.target.value)} /> : <input value={d[k]} onChange={e => set(k, e.target.value)} />}
    </label>);
  const faqSet = (i, j, v) => set('faq', d.faq.map((r, x) => x === i ? r.map((t, y) => y === j ? v : t) : r));
  return (
    <div className="cm">
      <header><b>NextYou CMS</b><span>Local draft editor. Saves in this browser only; nothing is published.</span>
        <div><button onClick={() => { save(d); setMsg('Saved locally'); }}>Save</button>
        <button onClick={() => { reset(); setD(DEFAULTS); setMsg('Reset to defaults'); }}>Reset</button>
        <a href="/" target="_blank">View site</a></div></header>
      {msg && <p className="cm-msg">{msg}</p>}
      <main>
        <section><h2>Home hero</h2>{field('heroTitle', 'Headline')}{field('heroSub', 'Sub-line', 1)}</section>
        <section><h2>Product</h2>{field('productName', 'Name')}{field('productTag', 'Tagline')}{field('productIntro', 'Intro', 1)}{field('price', 'Price text')}</section>
        <section><h2>Supplement Facts (per 2 capsules)</h2>
          {d.facts.map((f, i) => <div className="cm-row" key={i}>{[0, 1, 2].map(j => <input key={j} value={f[j]} placeholder={['Ingredient', 'Amount', 'Note'][j]} onChange={e => set('facts', d.facts.map((r, x) => x === i ? r.map((t, y) => y === j ? e.target.value : t) : r))} />)}</div>)}
        </section>
        <section><h2>Questions</h2>
          {d.faq.map((f, i) => <div className="cm-q" key={i}><input value={f[0]} onChange={e => faqSet(i, 0, e.target.value)} /><textarea rows="2" value={f[1]} onChange={e => faqSet(i, 1, e.target.value)} />
            <button onClick={() => set('faq', d.faq.filter((_, x) => x !== i))}>Remove</button></div>)}
          <button onClick={() => set('faq', [...d.faq, ['New question', 'Answer']])}>Add question</button>
        </section>
      </main>
    </div>);
}
