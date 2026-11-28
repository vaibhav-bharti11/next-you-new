import { useEffect, useState } from 'react';

// NextYou Studio commerce CMS, mounted inside React on /admin.
export default function AdminHost() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    import('../legacy/cms.js').then(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);
  return <div id="legacy-root" aria-busy={!ready} />;
}
