-- =============================================================
-- Medal Vault — Supabase Storage bucket setup
-- Run this AFTER schema.sql, in the SQL Editor
-- =============================================================

-- Create public bucket for race photos
insert into storage.buckets (id, name, public)
values ('race-photos', 'race-photos', true)
on conflict (id) do nothing;

-- Storage policies (open for personal use — no auth required)
create policy "Public read"
  on storage.objects for select
  using (bucket_id = 'race-photos');

create policy "Allow upload"
  on storage.objects for insert
  with check (bucket_id = 'race-photos');

create policy "Allow update"
  on storage.objects for update
  using (bucket_id = 'race-photos');

create policy "Allow delete"
  on storage.objects for delete
  using (bucket_id = 'race-photos');
