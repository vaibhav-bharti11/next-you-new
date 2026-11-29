-- The adjustment function checks the caller's CMS role itself; run it with owner rights so authenticated staff need no direct column grant on products.stock.
alter function public.cms_adjust_inventory(uuid,integer,text,text) security definer;
revoke all on function public.cms_adjust_inventory(uuid,integer,text,text) from public,anon;
grant execute on function public.cms_adjust_inventory(uuid,integer,text,text) to authenticated;
