-- ROAD CALCULATOR PRO V66: atomic, rate-limited campaign enqueue.
-- Run after SUPABASE_SETUP.sql, SUPABASE_V64_ACCESS_CONTROL.sql and SUPABASE_V65_CAMPAIGN_QUEUE.sql.
-- Safe to re-run. The function uses the caller's auth.uid(); no service-role key is needed.

create index if not exists notification_campaigns_admin_created_idx
  on public.notification_campaigns (created_by, created_at desc);

create or replace function public.enqueue_notification_campaign(
  p_title text,
  p_body text,
  p_audience text,
  p_priority text
)
returns table (
  id uuid,
  title text,
  audience text,
  priority text,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_title text := btrim(coalesce(p_title, ''));
  v_body text := btrim(coalesce(p_body, ''));
  v_count integer;
  v_daily integer;
begin
  if v_uid is null then
    raise exception using errcode = '28000', message = 'Authentication required';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.user_id = v_uid and p.role = 'admin'
  ) then
    raise exception using errcode = '42501', message = 'Admin permission required';
  end if;

  if char_length(v_title) not between 1 and 100
     or char_length(v_body) not between 1 and 500
     or p_audience is null or p_audience not in ('all','engineers','site','lab')
     or p_priority is null or p_priority not in ('low','normal','high') then
    raise exception using errcode = '22023', message = 'Invalid campaign fields';
  end if;

  -- Serialize requests per admin so concurrent calls cannot bypass limits.
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 6601));

  select count(*) into v_count
  from public.notification_campaigns c
  where c.created_by = v_uid
    and c.created_at > now() - interval '1 minute';
  if v_count >= 5 then
    raise exception using errcode = '54000', message = 'Campaign rate limit: try again in one minute';
  end if;

  select count(*) into v_daily
  from public.notification_campaigns c
  where c.created_by = v_uid
    and c.created_at >= date_trunc('day', now());
  if v_daily >= 100 then
    raise exception using errcode = '54000', message = 'Daily campaign limit reached';
  end if;

  return query
  insert into public.notification_campaigns as c
    (created_by, title, body, audience, priority, status)
  values
    (v_uid, v_title, v_body, p_audience, p_priority, 'queued')
  returning c.id, c.title, c.audience, c.priority, c.status, c.created_at;
end;
$$;

revoke all on function public.enqueue_notification_campaign(text,text,text,text) from public, anon;
grant execute on function public.enqueue_notification_campaign(text,text,text,text) to authenticated;

-- Defense in depth: browser roles cannot write campaign rows directly.
revoke insert, update, delete on public.notification_campaigns from anon, authenticated;
