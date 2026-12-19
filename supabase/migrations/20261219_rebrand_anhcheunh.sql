-- ============================================================================
-- Anhcheunh (អញ្ជើញ) Rebrand Migration
-- Updates live public.site_settings row (id = 1) copy to Anhcheunh branding
-- without touching infrastructure names, tables, RLS, or storage buckets.
--
-- Note: Existing telegram_username is preserved until owner confirms a new
-- @anhcheunh handle is secured (TODO(owner)).
-- ============================================================================

update public.site_settings
set
  hero_title = 'Timeless Digital Wedding Invitations, Crafted by Anhcheunh',
  hero_subtitle = 'Anhcheunh (អញ្ជើញ) crafts luxury bilingual Khmer & English digital wedding invitations featuring live RSVP tracking, Google Maps navigation, and — on Premium & VIP plans — romantic music, personalized guest links, and KHQR Angpao integration.'
where id = 1;

-- Safety insert in case a fresh project has not seeded row id = 1 yet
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
  'Timeless Digital Wedding Invitations, Crafted by Anhcheunh',
  'Anhcheunh (អញ្ជើញ) crafts luxury bilingual Khmer & English digital wedding invitations featuring live RSVP tracking, Google Maps navigation, and — on Premium & VIP plans — romantic music, personalized guest links, and KHQR Angpao integration.',
  'roselpo',
  '',
  null
)
on conflict (id) do nothing;
