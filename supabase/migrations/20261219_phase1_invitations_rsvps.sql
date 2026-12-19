-- ============================================================================
-- Phase 1 Migration: Deterministic template sort_order, max 2 featured,
-- real `invitations` table (/i/[slug]), and separate `rsvps` table.
-- ============================================================================

-- 1. Add sort_order to templates and normalize featured count (max 2)
alter table public.templates
  add column if not exists sort_order integer not null default 0;

create index if not exists idx_templates_sort_order
  on public.templates (sort_order asc, slug asc);

update public.templates set sort_order = 1, is_featured = true  where slug = 'angkor-heritage';
update public.templates set sort_order = 2, is_featured = false where slug = 'romduol-silk';
update public.templates set sort_order = 3, is_featured = false where slug = 'atelier-ivory';
update public.templates set sort_order = 4, is_featured = false where slug = 'monochrome-vows';
update public.templates set sort_order = 5, is_featured = true  where slug = 'jardin-de-rose';
update public.templates set sort_order = 6, is_featured = false where slug = 'blossom-peony';
update public.templates set sort_order = 7, is_featured = false where slug = 'imperial-champagne';
update public.templates set sort_order = 8, is_featured = false where slug = 'golden-palace';

-- 2. Update pricing copy so Premium honestly excludes VIP Custom templates
update public.pricing_packages
set features_array = jsonb_set(
  features_array,
  '{0,label}',
  '"Access to Basic & Premium Templates"'::jsonb
)
where lower(name_en) = 'premium'
  and features_array->0->>'label' = 'Access to All Luxury Templates';

-- 3. Create public.invitations table for real per-couple `/i/[slug]` pages
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,79}$'),
  template_slug text not null default 'angkor-heritage',
  package_tier text not null default 'Premium' check (
    package_tier in ('Basic', 'Premium', 'VIP Custom')
  ),
  groom_en text not null check (char_length(groom_en) between 1 and 80),
  bride_en text not null check (char_length(bride_en) between 1 and 80),
  groom_kh text not null default '',
  bride_kh text not null default '',
  parents_groom text,
  parents_bride text,
  event_date date not null,
  venue_name text not null,
  venue_address text not null,
  map_embed_url text,
  map_direct_url text,
  story_json jsonb not null default '[]'::jsonb,
  schedule_json jsonb not null default '[]'::jsonb,
  gallery_urls jsonb not null default '[]'::jsonb,
  music_url text,
  music_title text,
  khqr_usd_url text,
  khqr_khr_url text,
  bank_account_usd text,
  bank_account_khr text,
  is_published boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_invitations_slug on public.invitations (slug);
create index if not exists idx_invitations_published on public.invitations (is_published);

-- 4. Create separate public.rsvps table (privacy-safe: public INSERT only)
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 100),
  status text not null check (status in ('attending', 'declined')),
  guest_count integer not null default 1 check (guest_count between 0 and 10),
  wish_message text check (wish_message is null or char_length(wish_message) <= 500),
  invited_guest_label text check (invited_guest_label is null or char_length(invited_guest_label) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_invitation_id on public.rsvps (invitation_id, created_at desc);

-- 5. Enable RLS & explicit least-privilege grants
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;

grant select on public.invitations to anon, authenticated;
grant insert, update, delete on public.invitations to authenticated;

grant insert on public.rsvps to anon, authenticated;
grant select, update, delete on public.rsvps to authenticated;

-- Invitations RLS
drop policy if exists "Public can view published invitations" on public.invitations;
drop policy if exists "Admins can view all invitations" on public.invitations;
drop policy if exists "Admins can insert invitations" on public.invitations;
drop policy if exists "Admins can update invitations" on public.invitations;
drop policy if exists "Admins can delete invitations" on public.invitations;

create policy "Public can view published invitations"
  on public.invitations
  for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins can view all invitations"
  on public.invitations
  for select
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can insert invitations"
  on public.invitations
  for insert
  to authenticated
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update invitations"
  on public.invitations
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete invitations"
  on public.invitations
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- RSVPs RLS (public INSERT-only; guest lists stay private to studio admins)
drop policy if exists "Public can submit rsvps for published invitations" on public.rsvps;
drop policy if exists "Admins can view rsvps" on public.rsvps;
drop policy if exists "Admins can update rsvps" on public.rsvps;
drop policy if exists "Admins can delete rsvps" on public.rsvps;

create policy "Public can submit rsvps for published invitations"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.invitations i
      where i.id = invitation_id
        and i.is_published = true
        and (i.expires_at is null or i.expires_at > now())
    )
    and char_length(guest_name) between 1 and 100
    and status in ('attending', 'declined')
    and (
      (status = 'attending' and guest_count between 1 and 10)
      or (status = 'declined' and guest_count = 0)
    )
    and (wish_message is null or char_length(wish_message) <= 500)
  );

create policy "Admins can view rsvps"
  on public.rsvps
  for select
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update rsvps"
  on public.rsvps
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete rsvps"
  on public.rsvps
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));
