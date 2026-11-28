import { useEffect } from 'react';
export function setHead({ title, description, path, json }) {
  document.title = title;
  const set = (sel, make, attr, val) => { let e = document.head.querySelector(sel); if (!e) { e = make(); document.head.appendChild(e); } e.setAttribute(attr, val); };
  const meta = (k, v, p) => set(`meta[${p ? 'property' : 'name'}="${k}"]`, () => { const m = document.createElement('meta'); m.setAttribute(p ? 'property' : 'name', k); return m; }, 'content', v);
  meta('description', description); meta('og:title', title, 1); meta('og:description', description, 1); meta('og:type', 'website', 1); meta('og:site_name', 'NextYou', 1);
  set('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }, 'href', location.origin + path);
  document.head.querySelectorAll('script[data-ld]').forEach(s => s.remove());
  if (json) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.ld = '1'; s.textContent = JSON.stringify(json); document.head.appendChild(s); }
}
export default function useHead(o) { useEffect(() => { setHead(o); }, [o.title]); }
