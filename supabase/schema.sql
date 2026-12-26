-- ============================================================================
-- E-Invite Luxury Wedding Platform — Supabase Database Schema & RLS Policies
-- ============================================================================
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- It creates the 4 core tables, indexes, Row Level Security (RLS) policies,
-- Storage bucket ("e-invite-media") policies, and initial luxury seed data.
-- ============================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TEMPLATES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null check (
    category in (
      'Traditional Khmer',
      'Modern Minimalist',
      'Floral Luxury',
      'Royal Gold'
    )
  ),
  thumbnail_url text,
  demo_config_json jsonb not null default '{}'::jsonb,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_templates_category on public.templates (category);
create index if not exists idx_templates_featured on public.templates (is_featured);
create index if not exists idx_templates_sort_order on public.templates (sort_order asc, slug asc);
create index if not exists idx_templates_created_at on public.templates (created_at desc);

-- ----------------------------------------------------------------------------
-- 2. PRICING PACKAGES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.pricing_packages (
  id uuid primary key default gen_random_uuid(),
  name_kh text not null,
  name_en text not null,
  price numeric(10, 2) not null default 0,
  currency text not null default 'USD',
  features_array jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists idx_pricing_packages_sort on public.pricing_packages (sort_order asc);

-- ----------------------------------------------------------------------------
-- 3. SITE SETTINGS TABLE (Singleton row id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  hero_title text not null,
  hero_subtitle text not null,
  telegram_username text not null default 'roselpo',
  contact_phone text not null default '+855 12 888 999',
  khqr_image_url text
);

-- ----------------------------------------------------------------------------
-- 4. ORDERS & RSVPS TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.orders_rsvps (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  selected_template text not null,
  selected_package text not null,
  wedding_date text not null,
  special_notes text,
  status text not null default 'pending' check (
    status in ('pending', 'contacted', 'in_progress', 'completed', 'cancelled')
  ),
  invitation_id uuid references public.invitations(id) on delete set null,
  status_notes_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_rsvps_status on public.orders_rsvps (status);
create index if not exists idx_orders_rsvps_created_at on public.orders_rsvps (created_at desc);
create index if not exists idx_orders_rsvps_invitation_id on public.orders_rsvps (invitation_id);

-- ----------------------------------------------------------------------------
-- 5. LIVE INVITATIONS TABLE (/i/[slug])
-- ----------------------------------------------------------------------------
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
  khmer_lunar_date text,
  dress_code_kh text,
  dress_code_en text,
  parking_info_kh text,
  parking_info_en text,
  rsvp_deadline text,
  livestream_url text,
  thank_you_kh text,
  thank_you_en text,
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

-- ----------------------------------------------------------------------------
-- 6. SEPARATE RSVPS TABLE (Public INSERT-only, private to studio admins)
-- ----------------------------------------------------------------------------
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

-- Admin-only table for imported guest lists (?to= link generator)
create table if not exists public.invitation_guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  created_at timestamptz not null default now()
);

create index if not exists idx_invitation_guests_invitation_id on public.invitation_guests (invitation_id, created_at asc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- Admin authorization uses the Supabase JWT `app_metadata` claim:
--   (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
-- `raw_app_meta_data` can ONLY be modified by service_role or SQL Editor (never
-- by end users, unlike `user_metadata`).
--
-- To grant admin access to your studio account, run in Supabase SQL Editor:
--   update auth.users
--   set raw_app_meta_data =
--     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where lower(email) = lower('YOUR_ADMIN_EMAIL_HERE');
-- Then sign out and sign back in so the refreshed JWT carries the claim.

alter table public.templates enable row level security;
alter table public.pricing_packages enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders_rsvps enable row level security;
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
alter table public.invitation_guests enable row level security;

-- Explicit least-privilege table grants (required alongside RLS policies)
grant usage on schema public to anon, authenticated;
grant select on public.templates, public.pricing_packages, public.site_settings to anon, authenticated;
grant insert, update, delete on public.templates, public.pricing_packages, public.site_settings to authenticated;
grant insert on public.orders_rsvps to anon, authenticated;
grant select, update, delete on public.orders_rsvps to authenticated;
grant select on public.invitations to anon, authenticated;
grant insert, update, delete on public.invitations to authenticated;
grant insert on public.rsvps to anon, authenticated;
grant select, update, delete on public.rsvps to authenticated;
revoke all on public.invitation_guests from anon;
grant select, insert, update, delete on public.invitation_guests to authenticated;

-- Helper: Drop existing policies before recreating for idempotent runs
drop policy if exists "Public can view templates" on public.templates;
drop policy if exists "Admins can insert templates" on public.templates;
drop policy if exists "Admins can update templates" on public.templates;
drop policy if exists "Admins can delete templates" on public.templates;

create policy "Public can view templates"
  on public.templates
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert templates"
  on public.templates
  for insert
  to authenticated
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update templates"
  on public.templates
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete templates"
  on public.templates
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- Pricing Packages Policies
drop policy if exists "Public can view pricing packages" on public.pricing_packages;
drop policy if exists "Admins can insert pricing packages" on public.pricing_packages;
drop policy if exists "Admins can update pricing packages" on public.pricing_packages;
drop policy if exists "Admins can delete pricing packages" on public.pricing_packages;

create policy "Public can view pricing packages"
  on public.pricing_packages
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert pricing packages"
  on public.pricing_packages
  for insert
  to authenticated
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update pricing packages"
  on public.pricing_packages
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete pricing packages"
  on public.pricing_packages
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- Site Settings Policies
drop policy if exists "Public can view site settings" on public.site_settings;
drop policy if exists "Admins can insert site settings" on public.site_settings;
drop policy if exists "Admins can update site settings" on public.site_settings;
drop policy if exists "Admins can delete site settings" on public.site_settings;

create policy "Public can view site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert site settings"
  on public.site_settings
  for insert
  to authenticated
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete site settings"
  on public.site_settings
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- Orders & RSVPs Policies
-- Public visitors can submit new order/inquiry requests; only admins can read/manage them.
drop policy if exists "Public can submit orders" on public.orders_rsvps;
drop policy if exists "Admins can view orders" on public.orders_rsvps;
drop policy if exists "Admins can update orders" on public.orders_rsvps;
drop policy if exists "Admins can delete orders" on public.orders_rsvps;

create policy "Public can submit orders"
  on public.orders_rsvps
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and char_length(customer_name) between 1 and 180
    and char_length(phone) between 8 and 24
    and char_length(selected_template) between 1 and 120
    and char_length(selected_package) between 1 and 120
    and (special_notes is null or char_length(special_notes) <= 600)
  );

create policy "Admins can view orders"
  on public.orders_rsvps
  for select
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can update orders"
  on public.orders_rsvps
  for update
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'))
  with check ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

create policy "Admins can delete orders"
  on public.orders_rsvps
  for delete
  to authenticated
  using ((select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin'));

-- Invitations Policies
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

-- RSVPs Policies (public INSERT-only; guest lists stay private)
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

-- Invitation Guests Policies (strictly admin-only; never exposed publicly)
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

-- ============================================================================
-- SUPABASE STORAGE BUCKET & POLICIES ("e-invite-media")
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'e-invite-media',
  'e-invite-media',
  true,
  15728640, -- 15 MB bucket cap (server enforces <=5 MB images, <=15 MB audio)
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'audio/mpeg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Public can view e-invite media" on storage.objects;
drop policy if exists "Admins can upload e-invite media" on storage.objects;
drop policy if exists "Admins can update e-invite media" on storage.objects;
drop policy if exists "Admins can delete e-invite media" on storage.objects;

create policy "Public can view e-invite media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'e-invite-media');

create policy "Admins can upload e-invite media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'e-invite-media'
    and (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  );

create policy "Admins can update e-invite media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'e-invite-media'
    and (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  )
  with check (
    bucket_id = 'e-invite-media'
    and (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  );

create policy "Admins can delete e-invite media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'e-invite-media'
    and (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin')
  );

-- ============================================================================
-- INITIAL SEED DATA (Safe / Idempotent)
-- ============================================================================

insert into public.site_settings (
  id,
  hero_title,
  hero_subtitle,
  telegram_username,
  contact_phone,
  khqr_image_url
)
values (
  1,
  'Timeless Digital Wedding Invitations, Crafted for Forever',
  'Elevate your celebration with bilingual Khmer & English e-invitations featuring live RSVP tracking, Google Maps navigation, romantic music, and seamless KHQR Angpao blessing integration.',
  'roselpo',
  '+855 12 888 999',
  null
)
on conflict (id) do nothing;

insert into public.pricing_packages (
  name_kh,
  name_en,
  price,
  currency,
  features_array,
  is_popular,
  sort_order
)
select * from (
  values
    (
      'កញ្ចប់ Basic',
      'Basic',
      29::numeric,
      'USD',
      '[
        {"label": "Choice of Basic & Minimalist Templates", "included": true},
        {"label": "Bilingual Khmer & English Text", "included": true},
        {"label": "Google Maps Venue Navigation", "included": true},
        {"label": "Live Countdown Timer", "included": true},
        {"label": "Up to 8 Pre-Wedding Photos", "included": true},
        {"label": "Digital RSVP & Guest Wishes", "included": true},
        {"label": "KHQR Gift / Angpao Integration", "included": false},
        {"label": "Custom Background Music", "included": false},
        {"label": "Custom Domain & Bespoke Design", "included": false}
      ]'::jsonb,
      false,
      1
    ),
    (
      'កញ្ចប់ Premium',
      'Premium',
      59::numeric,
      'USD',
      '[
        {"label": "Access to Basic & Premium Templates (excludes VIP)", "included": true},
        {"label": "Bilingual Khmer & English + Guest Name URL", "included": true},
        {"label": "Google Maps for Ceremony & Reception", "included": true},
        {"label": "Live Countdown + Add to Calendar", "included": true},
        {"label": "Up to 25 HD Pre-Wedding Photos", "included": true},
        {"label": "Digital RSVP Dashboard & Export", "included": true},
        {"label": "KHQR Gift / Angpao (USD & KHR)", "included": true},
        {"label": "Custom Background Music Track", "included": true},
        {"label": "Custom Domain & Bespoke Design", "included": false}
      ]'::jsonb,
      true,
      2
    ),
    (
      'កញ្ចប់ VIP Custom',
      'VIP Custom',
      119::numeric,
      'USD',
      '[
        {"label": "Bespoke Art Direction & Custom Crest", "included": true},
        {"label": "Personalized Guest Links (Unlimited)", "included": true},
        {"label": "Multi-Event Schedule & Google Maps", "included": true},
        {"label": "Live Countdown + Calendar & Reminders", "included": true},
        {"label": "Unlimited HD Photo & Video Gallery", "included": true},
        {"label": "Priority RSVP Dashboard + Seating Notes", "included": true},
        {"label": "Multi-Bank KHQR Gift / Angpao Suite", "included": true},
        {"label": "Custom Background Music & Intro Animation", "included": true},
        {"label": "Dedicated Custom Domain (.com) Included", "included": true}
      ]'::jsonb,
      false,
      3
    )
) as seed(name_kh, name_en, price, currency, features_array, is_popular, sort_order)
where not exists (select 1 from public.pricing_packages);

insert into public.templates (
  title,
  slug,
  category,
  thumbnail_url,
  demo_config_json,
  is_featured,
  sort_order
)
values
  (
    'Angkor Heritage',
    'angkor-heritage',
    'Traditional Khmer',
    '/images/templates/angkor-heritage.jpg',
    '{
      "khmerName": "មរតកអង្គរ",
      "tier": "Premium",
      "coupleEn": "Sovann & Bopha",
      "coupleKh": "សុវណ្ណ & បុប្ផា",
      "isoDate": "2027-02-14",
      "date": "14 February 2027",
      "venue": "Chroy Changvar Grand Hall, Phnom Penh",
      "description": "Intricate Khmer Kbach corner frames paired with classical Moul calligraphy and warm temple-gold tones.",
      "palette": {"bg": "#231B15", "surface": "#2E231B", "accent": "#D9B36C", "text": "#F9F3E7", "border": "#A68243"}
    }'::jsonb,
    true,
    1
  ),
  (
    'Romduol Silk',
    'romduol-silk',
    'Traditional Khmer',
    '/images/templates/romduol-silk.jpg',
    '{
      "khmerName": "សូត្ររំដួល",
      "tier": "Basic",
      "coupleEn": "Vichea & Kanha",
      "coupleKh": "វិជ្ជា & កញ្ញា",
      "isoDate": "2027-03-22",
      "date": "22 March 2027",
      "venue": "Koh Pich Convention Center, Phnom Penh",
      "description": "Soft ivory Khmer silk backdrop adorned with delicate golden Romduol motifs and ceremonial bilingual layout.",
      "palette": {"bg": "#FBF6EC", "surface": "#FFFFFF", "accent": "#B88E44", "text": "#2A2118", "border": "#DFC48C"}
    }'::jsonb,
    false,
    2
  ),
  (
    'Atelier Ivory',
    'atelier-ivory',
    'Modern Minimalist',
    '/images/templates/atelier-ivory.jpg',
    '{
      "khmerName": "អាតឺលីយ៉េ ភ្លុកដំរី",
      "tier": "Basic",
      "coupleEn": "David & Sreynich",
      "coupleKh": "ដេវីដ & ស្រីនិច្ច",
      "isoDate": "2027-05-08",
      "date": "08 May 2027",
      "venue": "Rosewood Phnom Penh",
      "description": "Editorial magazine typography with generous whitespace, fine architectural hairlines, and serene balance.",
      "palette": {"bg": "#FAF8F5", "surface": "#FFFFFF", "accent": "#8C7355", "text": "#1C1B1A", "border": "#E3DCD2"}
    }'::jsonb,
    false,
    3
  ),
  (
    'Monochrome Vows',
    'monochrome-vows',
    'Modern Minimalist',
    '/images/templates/monochrome-vows.jpg',
    '{
      "khmerName": "ពាក្យសន្យា ម៉ូណូក្រូម",
      "tier": "Premium",
      "coupleEn": "Rithy & Maly",
      "coupleKh": "ឫទ្ធី & ម៉ាលី",
      "isoDate": "2027-06-19",
      "date": "19 June 2027",
      "venue": "Hyatt Regency Phnom Penh",
      "description": "Ultra-chic deep charcoal canvas with crisp serif contrast and minimalist interactive timeline cards.",
      "palette": {"bg": "#181818", "surface": "#232221", "accent": "#D6B77B", "text": "#F5F2EC", "border": "#3D3934"}
    }'::jsonb,
    false,
    4
  ),
  (
    'Jardin de Rose',
    'jardin-de-rose',
    'Floral Luxury',
    '/images/templates/jardin-de-rose.jpg',
    '{
      "khmerName": "សួនផ្កាកុលាប",
      "tier": "Premium",
      "coupleEn": "Piseth & Leakhena",
      "coupleKh": "ពិសិដ្ឋ & លក្ខិណា",
      "isoDate": "2027-11-11",
      "date": "11 November 2027",
      "venue": "Sofitel Phnom Penh Phokeethra",
      "description": "Romantic blush botanicals, soft watercolor petals, and flowing italic scripts designed for garden receptions.",
      "palette": {"bg": "#FDF5F2", "surface": "#FFFFFF", "accent": "#B9836E", "text": "#342724", "border": "#E8CEC3"}
    }'::jsonb,
    true,
    5
  ),
  (
    'Blossom Peony',
    'blossom-peony',
    'Floral Luxury',
    '/images/templates/blossom-peony.jpg',
    '{
      "khmerName": "ផ្កាព្យូនីរីក",
      "tier": "VIP Custom",
      "coupleEn": "Narith & Socheata",
      "coupleKh": "ណារិទ្ធ & សុជាតា",
      "isoDate": "2027-12-05",
      "date": "05 December 2027",
      "venue": "Raffles Hotel Le Royal",
      "description": "Layered ivory parchment framed with champagne foliage, animated petal drift, and bespoke crest monogram.",
      "palette": {"bg": "#F8F3EC", "surface": "#FFFDF9", "accent": "#C09359", "text": "#2C241E", "border": "#E3CFB4"}
    }'::jsonb,
    false,
    6
  ),
  (
    'Imperial Champagne',
    'imperial-champagne',
    'Royal Gold',
    '/images/templates/imperial-champagne.jpg',
    '{
      "khmerName": "សាំប៉ាញរាជវង្ស",
      "tier": "VIP Custom",
      "coupleEn": "Channara & Mealea",
      "coupleKh": "ចាន់ណារ៉ា & មាលា",
      "isoDate": "2027-12-27",
      "date": "27 December 2027",
      "venue": "The Premier Centre Sen Sok",
      "description": "Opulent champagne-gold foil embossing on rich obsidian silk with grand monogram seal and VIP concierge flow.",
      "palette": {"bg": "#171411", "surface": "#231E18", "accent": "#E1BE75", "text": "#FBF5E8", "border": "#B89246"}
    }'::jsonb,
    false,
    7
  ),
  (
    'Golden Palace',
    'golden-palace',
    'Royal Gold',
    '/images/templates/golden-palace.jpg',
    '{
      "khmerName": "វិមានមាស",
      "tier": "Premium",
      "coupleEn": "Kosal & Dalis",
      "coupleKh": "កុសល & ដាលីស",
      "isoDate": "2028-01-16",
      "date": "16 January 2028",
      "venue": "Garden City Hotel, Phnom Penh",
      "description": "Luminous warm-gold archways, regal double borders, and dignified Khmer-English ceremony program layout.",
      "palette": {"bg": "#F6EFE1", "surface": "#FFFDF8", "accent": "#A88135", "text": "#241D14", "border": "#D4B370"}
    }'::jsonb,
    false,
    8
  )
on conflict (slug) do nothing;
