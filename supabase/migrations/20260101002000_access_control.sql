-- ROAD CALCULATOR PRO V64: secure role foundation for administration.
-- Run in Supabase SQL Editor. Never assign roles from browser code.
alter table public.profiles add column if not exists role text not null default 'user';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_role_allowed') then
    alter table public.profiles add constraint profiles_role_allowed check (role in ('user','admin'));
  end if;
end $$;
-- Users may read their own profile, but cannot change their role.
revoke update on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
-- Permit profile name updates only; role remains protected by a column-level grant.
grant update (full_name) on table public.profiles to authenticated;
-- Admin role assignment must be performed by a trusted project owner in SQL Editor.
-- Example (replace with the verified account UUID):
-- update public.profiles set role='admin' where user_id='00000000-0000-0000-0000-000000000000';
