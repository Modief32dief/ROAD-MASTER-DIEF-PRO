-- ROAD CALCULATOR PRO V67: safe campaign lifecycle controls.
-- Run after SUPABASE_SETUP.sql, V64, V65 and V66 migrations.
-- This migration does not send push notifications; it manages queued campaigns only.

create or replace function public.cancel_notification_campaign(p_campaign_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_changed integer := 0;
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

  if p_campaign_id is null then
    raise exception using errcode = '22023', message = 'Campaign id is required';
  end if;

  -- A campaign can only be cancelled while still queued. Processing/sent/failed
  -- campaigns are immutable through this endpoint to avoid false cancellation claims.
  update public.notification_campaigns c
     set status = 'cancelled', updated_at = now()
   where c.id = p_campaign_id
     and c.status = 'queued';

  get diagnostics v_changed = row_count;
  return v_changed = 1;
end;
$$;

revoke all on function public.cancel_notification_campaign(uuid) from public, anon;
grant execute on function public.cancel_notification_campaign(uuid) to authenticated;

-- Admins may read campaign history through the existing V65 RLS policy.
-- No direct UPDATE/DELETE grant is added; lifecycle changes remain RPC-only.
