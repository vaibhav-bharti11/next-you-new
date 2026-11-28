const I = (p) => <svg className="nf-ico" viewBox="0 0 32 32" width="1.1em" height="1.1em" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>;
const Moon = () => I(<path d="M24 20.5A10 10 0 0 1 11.5 8 10 10 0 1 0 24 20.5Z" />);
const Caps = () => I(<g><rect x="4" y="11" width="24" height="10" rx="5" transform="rotate(-35 16 16)" /><path d="M13 9.5l9 13" /></g>);
const Orbit = () => I(<g><circle cx="16" cy="16" r="3" /><ellipse cx="16" cy="16" rx="12" ry="5" transform="rotate(-30 16 16)" /></g>);
import { FOOTER } from './siteContent.js';
export default function Footer() {
  return (
    <footer className="nf">
      <div className="nf-in">
        <div className="nf-left">
          <div className="nf-mark">nextyou<i /></div>
          <p className="nf-line">One nightly formula <Moon /> of magnesium, <Caps /> L-Theanine and <Orbit /> melatonin.</p>
          <a className="nf-box" href="/journal"><span><b>{FOOTER.tagline}</b><small>{FOOTER.taglineSub}</small></span><em aria-hidden="true">→</em></a>
          <p className="nf-note">{FOOTER.notice}</p>
        </div>
        <nav className="nf-cols" aria-label="Footer">
          {FOOTER.cols.map(([h, ls]) => (<div key={h}><h4>{h}</h4>{ls.map(([t, u]) => <a key={u} href={u}>{t}</a>)}</div>))}
        </nav>
      </div>
      <div className="nf-band"><span aria-hidden="true">nextyou</span><small>© 2026 NextYou</small></div>
    </footer>
  );
}
