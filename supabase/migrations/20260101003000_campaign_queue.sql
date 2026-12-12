-- ROAD CALCULATOR PRO V65: secure server-side campaign queue (NOT push delivery).
-- Run after SUPABASE_SETUP.sql and SUPABASE_V64_ACCESS_CONTROL.sql.
create table if not exists public.notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 100),
  body text not null check (char_length(body) between 1 and 500),
  audience text not null check (audience in ('all','engineers','site','lab')),
  priority text not null check (priority in ('low','normal','high')),
  status text not null default 'queued' check (status in ('queued','processing','sent','failed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notification_campaigns_created_at_idx on public.notification_campaigns(created_at desc);
alter table public.notification_campaigns enable row level security;
revoke all on public.notification_campaigns from anon, authenticated;
grant select on public.notification_campaigns to authenticated;
drop policy if exists "Admins can view notification campaigns" on public.notification_campaigns;
create policy "Admins can view notification campaigns" on public.notification_campaigns
 for select to authenticated using (
   exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin')
 );
-- Inserts/updates are performed only by the Edge Function using the service role after checking the caller.
