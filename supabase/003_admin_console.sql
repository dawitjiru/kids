-- BrightPath Kids: the super admin runs the system and has no family.
-- Run after 001 and 002. Safe to run more than once.
--
--   * app_settings: one row of system-wide settings the admin controls
--     (games switched off for everyone, a message shown to every family).
--     Signed-in parents can read it; only the super admin can change it.
--   * The super admin's account can't own players any more.

create table if not exists public.app_settings (
  id smallint primary key default 1 check (id = 1),
  disabled_games text[] not null default '{}',
  announcement text check (length(announcement) <= 300),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
insert into public.app_settings (id) values (1) on conflict do nothing;

alter table public.app_settings enable row level security;

drop policy if exists app_settings_read on public.app_settings;
create policy app_settings_read on public.app_settings for select to authenticated
  using (public.is_active_parent() or public.is_admin());
drop policy if exists app_settings_admin on public.app_settings;
create policy app_settings_admin on public.app_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to authenticated;
grant update (disabled_games, announcement, updated_at, updated_by) on public.app_settings to authenticated;

-- Players belong to families: the super admin's own account can't add any.
drop policy if exists children_insert on public.children;
create policy children_insert on public.children for insert to authenticated
  with check (parent_id = auth.uid() and public.is_active_parent() and not public.is_admin());

-- Ask the API to pick up the change straight away.
notify pgrst, 'reload schema';
