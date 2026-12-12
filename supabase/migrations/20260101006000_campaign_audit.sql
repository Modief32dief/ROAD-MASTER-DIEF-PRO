-- ROAD CALCULATOR PRO V68: append-only campaign audit history.
-- Run after the base schema and V64-V67 migrations. Safe to re-run.

create table if not exists public.notification_campaign_events (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.notification_campaigns(id) on delete restrict,
  event_type text not null check (event_type in ('created','status_changed')),
  old_status text,
  new_status text not null check (new_status in ('queued','processing','sent','failed','cancelled')),
  actor_id uuid references auth.users(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create index if not exists notification_campaign_events_campaign_time_idx
  on public.notification_campaign_events (campaign_id, occurred_at desc);

alter table public.notification_campaign_events enable row level security;
revoke all on public.notification_campaign_events from anon, authenticated;
grant select on public.notification_campaign_events to authenticated;
drop policy if exists "Admins can read campaign audit events" on public.notification_campaign_events;
create policy "Admins can read campaign audit events"
  on public.notification_campaign_events for select to authenticated
  using (exists (select 1 from public.profiles p where p.user_id = auth.uid() and p.role = 'admin'));

create or replace function public.log_notification_campaign_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notification_campaign_events
      (campaign_id, event_type, old_status, new_status, actor_id)
    values
      (new.id, 'created', null, new.status, coalesce(auth.uid(), new.created_by));
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.notification_campaign_events
      (campaign_id, event_type, old_status, new_status, actor_id)
    values
      (new.id, 'status_changed', old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

revoke all on function public.log_notification_campaign_event() from public, anon, authenticated;
drop trigger if exists notification_campaign_audit_insert on public.notification_campaigns;
create trigger notification_campaign_audit_insert
  after insert on public.notification_campaigns
  for each row execute function public.log_notification_campaign_event();
drop trigger if exists notification_campaign_audit_status on public.notification_campaigns;
create trigger notification_campaign_audit_status
  after update of status on public.notification_campaigns
  for each row execute function public.log_notification_campaign_event();

-- No client role receives INSERT/UPDATE/DELETE access to the audit table.
