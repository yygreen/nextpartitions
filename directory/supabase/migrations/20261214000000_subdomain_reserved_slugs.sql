-- The directory moved to its own subdomain (installers.nextpartitions.com): state hubs at /<state>/, installer
-- profiles at /<installer>/, plus /apply/, /portal/, /quote/ and the old /installers/ prefix (redirected).
-- An installer whose name makes one of those slugs gets '-installers' added (dir_installers_slug_guard).
create or replace function dir_reserved_slug(s text) returns boolean
language sql stable as $$
  select s in ('apply', 'portal', 'quote', 'installers', 'assets', 'api')
      or exists (select 1 from dir_states where slug = s);
$$;
