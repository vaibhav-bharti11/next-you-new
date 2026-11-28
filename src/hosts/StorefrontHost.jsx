import { useEffect, useState } from 'react';

// Hosts the verified Seed-reference storefront markup and behavior inside React.
// The legacy module renders into #legacy-root once per full page load;
// navigation between pages is a full document load, matching the current site.
export default function StorefrontHost() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await import('../legacy/main.js');
      await import('../legacy/store-content.js');
      if (!cancelled) setReady(true);
    })();
    return () => { cancelled = true; };
  }, []);
  return <div id="legacy-root" aria-busy={!ready} />;
}
