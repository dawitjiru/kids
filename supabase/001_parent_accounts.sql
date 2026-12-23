-- BrightPath Kids: parent accounts, approved emails, children and the super admin.
-- Run once in the Supabase SQL editor of the project made for this app only.
--
-- Who can do what
--   * Only an email on approved_parents (or app_admins) can create an account.
--   * A parent sees and changes only their own children, and only while their
--     email is still approved and confirmed. Removing the email locks them out.
--   * The super admin (app_admins) reads and manages everything.
--   * PINs are stored as bcrypt hashes in a table no client can read.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists citext with schema extensions;

/* ---------- tables ---------- */
create table if not exists public.app_admins (
  email extensions.citext primary key,
  added_at timestamptz not null default now()
);
insert into public.app_admins (email) values ('dawit.jiru@gmail.com') on conflict do nothing;

create table if not exists public.approved_parents (
  email extensions.citext primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  note text check (length(note) <= 200),
  added_by uuid references auth.users (id) on delete set null,
  added_at timestamptz not null default now()
);

create table if not exists public.parents (
  id uuid primary key references auth.users (id) on delete cascade,
  email extensions.citext not null unique,
  display_name text check (length(display_name) <= 60),
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);

create table if not exists public.parent_pins (
  parent_id uuid primary key references public.parents (id) on delete cascade,
  pin_hash text not null,
  fails smallint not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.children (
  id text primary key check (length(id) between 6 and 64),
  parent_id uuid not null references public.parents (id) on delete cascade,
  name text not null check (length(name) between 1 and 18),
  grade smallint not null check (grade between 0 and 4),
  data jsonb not null check (pg_column_size(data) < 512000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists children_parent_idx on public.children (parent_id);

/* ---------- who is asking ---------- */
-- Super admin: email listed in app_admins and confirmed.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from auth.users u join public.app_admins a on a.email = u.email::citext
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

-- Parent allowed in right now: confirmed email that is still approved (or admin).
create or replace function public.is_active_parent() returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null
      and (exists (select 1 from public.approved_parents p where p.email = u.email::citext)
           or exists (select 1 from public.app_admins a where a.email = u.email::citext))
  );
$$;

/* ---------- sign-up guard ---------- */
create or replace function public.bp_guard_signup() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from public.approved_parents where email = new.email::citext)
     and not exists (select 1 from public.app_admins where email = new.email::citext) then
    raise exception 'BP_NOT_APPROVED: this email has not been approved for BrightPath Kids';
  end if;
  return new;
end $$;
drop trigger if exists bp_guard_signup on auth.users;
create trigger bp_guard_signup before insert on auth.users
  for each row execute function public.bp_guard_signup();

create or replace function public.bp_new_user() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  insert into public.parents (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists bp_new_user on auth.users;
create trigger bp_new_user after insert on auth.users
  for each row execute function public.bp_new_user();

create or replace function public.bp_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists children_touch on public.children;
create trigger children_touch before update on public.children
  for each row execute function public.bp_touch();

/* ---------- row level security ---------- */
alter table public.app_admins enable row level security;
alter table public.approved_parents enable row level security;
alter table public.parents enable row level security;
alter table public.parent_pins enable row level security; -- no policies: functions only
alter table public.children enable row level security;

drop policy if exists admins_read on public.app_admins;
create policy admins_read on public.app_admins for select to authenticated using (public.is_admin());

drop policy if exists approved_admin on public.approved_parents;
create policy approved_admin on public.approved_parents for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists parents_read on public.parents;
create policy parents_read on public.parents for select to authenticated
  using ((id = auth.uid() and public.is_active_parent()) or public.is_admin());
drop policy if exists parents_update on public.parents;
create policy parents_update on public.parents for update to authenticated
  using (id = auth.uid() and public.is_active_parent()) with check (id = auth.uid());
-- Parents may change only these columns of their own row.
revoke update on public.parents from authenticated, anon;
grant update (display_name, settings, last_seen) on public.parents to authenticated;
revoke insert, delete on public.parents from authenticated, anon;

drop policy if exists children_read on public.children;
create policy children_read on public.children for select to authenticated
  using ((parent_id = auth.uid() and public.is_active_parent()) or public.is_admin());
drop policy if exists children_insert on public.children;
create policy children_insert on public.children for insert to authenticated
  with check (parent_id = auth.uid() and public.is_active_parent());
drop policy if exists children_update on public.children;
create policy children_update on public.children for update to authenticated
  using ((parent_id = auth.uid() and public.is_active_parent()) or public.is_admin())
  with check ((parent_id = auth.uid() and public.is_active_parent()) or public.is_admin());
drop policy if exists children_delete on public.children;
create policy children_delete on public.children for delete to authenticated
  using ((parent_id = auth.uid() and public.is_active_parent()) or public.is_admin());

revoke all on public.app_admins, public.approved_parents, public.parents, public.parent_pins, public.children from anon;
revoke all on public.parent_pins from authenticated;

/* ---------- PIN ---------- */
create or replace function public.set_pin(p_pin text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if auth.uid() is null or not public.is_active_parent() then raise exception 'not allowed'; end if;
  if p_pin !~ '^\d{4,6}$' then raise exception 'PIN must be 4 to 6 digits'; end if;
  insert into public.parent_pins (parent_id, pin_hash) values (auth.uid(), crypt(p_pin, gen_salt('bf', 8)))
  on conflict (parent_id) do update set pin_hash = excluded.pin_hash, fails = 0, locked_until = null, updated_at = now();
end $$;

create or replace function public.has_pin() returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from public.parent_pins where parent_id = auth.uid());
$$;

-- Five wrong tries lock the PIN for five minutes.
create or replace function public.verify_pin(p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare r public.parent_pins;
begin
  if auth.uid() is null or not public.is_active_parent() then raise exception 'not allowed'; end if;
  select * into r from public.parent_pins where parent_id = auth.uid() for update;
  if not found then return false; end if;
  if r.locked_until is not null and r.locked_until > now() then raise exception 'BP_PIN_LOCKED'; end if;
  if r.pin_hash = crypt(coalesce(p_pin, ''), r.pin_hash) then
    update public.parent_pins set fails = 0, locked_until = null where parent_id = auth.uid();
    return true;
  end if;
  update public.parent_pins
     set fails = case when r.fails + 1 >= 5 then 0 else r.fails + 1 end,
         locked_until = case when r.fails + 1 >= 5 then now() + interval '5 minutes' else null end
   where parent_id = auth.uid();
  return false;
end $$;

/* ---------- admin ---------- */
create or replace function public.admin_families()
returns table (parent_id uuid, email text, display_name text, created_at timestamptz, last_seen timestamptz,
               approved boolean, is_admin boolean, children bigint)
language sql stable security definer set search_path = public, extensions as $$
  select p.id, p.email::text, p.display_name, p.created_at, p.last_seen,
         exists (select 1 from public.approved_parents a where a.email = p.email),
         exists (select 1 from public.app_admins a where a.email = p.email),
         (select count(*) from public.children c where c.parent_id = p.id)
  from public.parents p
  where public.is_admin()
  order by p.created_at;
$$;

revoke execute on function public.set_pin(text), public.verify_pin(text), public.has_pin(), public.admin_families(),
  public.is_admin(), public.is_active_parent() from anon, public;
grant execute on function public.set_pin(text), public.verify_pin(text), public.has_pin(), public.admin_families(),
  public.is_admin(), public.is_active_parent() to authenticated;
