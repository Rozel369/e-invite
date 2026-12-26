-- ============================================================================
-- Additive Migration: Admin Live Invitation Editor
-- Date: 2026-12-26
-- ============================================================================
-- Additive only — does NOT rename tables, existing columns, the e-invite-media
-- bucket, env vars, or existing storage URLs.
--
-- Changes:
-- 1. Link orders_rsvps <-> invitations via nullable invitation_id FK.
-- 2. Add status_notes_json on orders_rsvps for timestamped admin notes.
-- 3. Add admin-only public.invitation_guests table for ?to= bulk guest links
--    (never exposed publicly; zero anon grants or policies).
-- 4. Allow MP3/M4A audio MIME types and 15 MB max file size on e-invite-media
--    bucket (application server validates images <= 5 MB jpg/png/webp and
--    audio <= 15 MB mp3/m4a strictly).
-- ============================================================================

-- 1. Add invitation_id FK + status_notes_json to orders_rsvps
alter table public.orders_rsvps
  add column if not exists invitation_id uuid references public.invitations(id) on delete set null,
  add column if not exists status_notes_json jsonb not null default '[]'::jsonb;

create index if not exists idx_orders_rsvps_invitation_id
  on public.orders_rsvps (invitation_id);

-- 2. Admin-only table for imported guest lists (?to= link generator)
create table if not exists public.invitation_guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitation_guests_invitation_id
  on public.invitation_guests (invitation_id, created_at asc);

alter table public.invitation_guests enable row level security;

-- Least-privilege grants: NO anon access whatsoever
revoke all on public.invitation_guests from anon;
grant select, insert, update, delete on public.invitation_guests to authenticated;

drop policy if exists "Admins can view invitation guests" on public.invitation_guests;
drop policy if exists "Admins can insert invitation guests" on public.invitation_guests;
drop policy if exists "Admins can update invitation guests" on public.invitation_guests;
drop policy if exists "Admins can delete invitation guests" on public.invitation_guests;

create policy "Admins can view invitation guests"
  on public.invitation_guests
  for select
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can insert invitation guests"
  on public.invitation_guests
  for insert
  to authenticated
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update invitation guests"
  on public.invitation_guests
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete invitation guests"
  on public.invitation_guests
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- 3. Expand e-invite-media bucket to accept wedding background music (MP3/M4A)
-- while keeping all existing image MIME types intact.
update storage.buckets
set
  file_size_limit = 15728640, -- 15 MB (server enforces 5 MB for images, 15 MB for music)
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'audio/mpeg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac'
  ]
where id = 'e-invite-media';
