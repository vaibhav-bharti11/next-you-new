import { useEffect, useState } from 'react';
// Read-only published content from the existing NextYou Supabase store-api.
// Off unless VITE_CMS_CONTENT=1, because the content currently published there
// predates the supplied Circaden facts and would replace approved copy.
const ON = import.meta.env.VITE_CMS_CONTENT === '1';
const BASE = import.meta.env.VITE_SUPABASE_URL || 'https://kisewvontarimskgagnw.supabase.co';
export default function useCms() {
  const [cms, setCms] = useState(null);
  useEffect(() => {
    if (!ON) return;
    let live = true;
    fetch(BASE + '/functions/v1/store-api/content').then(r => r.ok ? r.json() : null)
      .then(j => { if (live && j && j.content) setCms(j.content); }).catch(() => {});
    return () => { live = false; };
  }, []);
  return cms;
}
export const published = (list) => (list || []).filter(x => x && x.is_active !== false && x.is_published !== false);
