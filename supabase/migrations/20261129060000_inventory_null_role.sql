do $m$
declare d text;
begin
  select pg_get_functiondef(oid) into d from pg_proc where proname='cms_adjust_inventory' and pronamespace='public'::regnamespace;
  d:=replace(d,'if actor_role not in','if actor_role is null or actor_role not in');
  execute d;
end $m$;
