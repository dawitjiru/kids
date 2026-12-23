-- BrightPath Kids: give signed-in parents the table access the app needs.
-- Newer Supabase projects don't grant new tables to the API roles
-- automatically, so 001 alone leaves parents with "permission denied".
-- Row-level security from 001 still decides which rows each parent sees.
-- Safe to run more than once.

grant usage on schema public to authenticated;

grant select, insert, update, delete on public.children to authenticated;
grant select on public.parents to authenticated;
grant update (display_name, settings, last_seen) on public.parents to authenticated;
grant select, insert, update, delete on public.approved_parents to authenticated;
grant select on public.app_admins to authenticated;
-- parent_pins stays closed: only the PIN functions touch it.

grant execute on function public.set_pin(text), public.verify_pin(text), public.has_pin(),
  public.admin_families(), public.is_admin(), public.is_active_parent() to authenticated;

-- Signed-out visitors get nothing.
revoke all on public.app_admins, public.approved_parents, public.parents, public.parent_pins, public.children from anon;

-- Ask the API to pick up the change straight away.
notify pgrst, 'reload schema';
