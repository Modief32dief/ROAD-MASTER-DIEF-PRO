-- ROAD CALCULATOR PRO V48.2 production cloud migration
-- Run in Supabase SQL Editor as project owner. Safe to re-run.

-- Preserve previous cloud payloads before every update. Snapshots are private to each user.
create table if not exists public.road_user_data_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  source_updated_at timestamptz,
  archived_at timestamptz not null default now()
);
create index if not exists road_user_data_history_user_archived_idx
  on public.road_user_data_history(user_id, archived_at desc);
alter table public.road_user_data_history enable row level security;
revoke all on public.road_user_data_history from anon, authenticated;
grant select on public.road_user_data_history to authenticated;
drop policy if exists "Users read own cloud history" on public.road_user_data_history;
create policy "Users read own cloud history" on public.road_user_data_history
  for select to authenticated using (auth.uid() = user_id);

create or replace function public.archive_road_user_data_before_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.road_user_data_history(user_id, payload, source_updated_at)
  values(old.user_id, old.payload, old.updated_at);
  return new;
end; $$;
revoke all on function public.archive_road_user_data_before_update() from public, anon, authenticated;
drop trigger if exists road_user_data_archive_before_update on public.road_user_data;
create trigger road_user_data_archive_before_update
before update on public.road_user_data
for each row execute function public.archive_road_user_data_before_update();

-- Photo metadata; actual binary objects live in the private Storage bucket below.
create table if not exists public.road_photo_files (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null,
  file_name text not null,
  content_type text,
  size_bytes bigint not null default 0 check (size_bytes >= 0 and size_bytes <= 8388608),
  project_id text,
  captured_date date,
  created_at timestamptz not null default now(),
  unique(user_id, object_path)
);
alter table public.road_photo_files enable row level security;
revoke all on public.road_photo_files from anon;
grant select, insert, update, delete on public.road_photo_files to authenticated;
drop policy if exists "Users manage own photo metadata" on public.road_photo_files;
create policy "Users manage own photo metadata" on public.road_photo_files
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values('road-field-photos', 'road-field-photos', false, 8388608,
       array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set public = false, file_size_limit = 8388608,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload own road photos" on storage.objects;
create policy "Users upload own road photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'road-field-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users read own road photos" on storage.objects;
create policy "Users read own road photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'road-field-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update own road photos" on storage.objects;
create policy "Users update own road photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'road-field-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'road-field-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own road photos" on storage.objects;
create policy "Users delete own road photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'road-field-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Keep the primary backup table private and enforce payload bounds.
alter table public.road_user_data enable row level security;
revoke all on public.road_user_data from anon;
grant select, insert, update on public.road_user_data to authenticated;
