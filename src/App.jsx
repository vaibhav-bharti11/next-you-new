import StorefrontHost from './hosts/StorefrontHost.jsx';
import Proof from './proof/Proof.jsx';
import AdminHost from './hosts/AdminHost.jsx';
import NativeRouter, { NATIVE } from './native/Router.jsx';

import { useState, useEffect } from 'react';
import { subscribe, loadSite } from './native/siteContent.js';

export default function App() {
  const [, tick] = useState(0);
  useEffect(() => { const off = subscribe(() => tick((n) => n + 1)); loadSite(); return off; }, []);
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const ALIAS = { '/questions': '/faq', '/privacy': '/privacy-policy', '/terms': '/terms-conditions', '/shop': '/products', '/store': '/products', '/cart': '/products', '/bag': '/products', '/checkout': '/products', '/collections': '/products' };
  if (ALIAS[path]) { if (typeof window !== 'undefined') window.location.replace(ALIAS[path]); return null; }
  if (path === '/proof' || path === '/') return <Proof />;
  if (path === '/cms') { window.location.replace('/admin'); return null; }
  if (NATIVE.includes(path) || path.startsWith('/journal/')) return <NativeRouter path={path} />;
  if (path === '/admin' || path.startsWith('/admin/')) return <AdminHost />;
  return <StorefrontHost />;
}
