-- ============================================================================
-- Phase 3 Migration: Khmer naming consistency & Cambodian wedding ceremony fields
-- ============================================================================

-- 1. Unify pricing package Khmer labels (Basic / Premium / VIP Custom)
update public.pricing_packages set name_kh = 'កញ្ចប់ Basic'      where lower(name_en) = 'basic';
update public.pricing_packages set name_kh = 'កញ្ចប់ Premium'    where lower(name_en) = 'premium';
update public.pricing_packages set name_kh = 'កញ្ចប់ VIP Custom' where lower(name_en) like '%vip%';

-- 2. Align template Khmer names with their English titles
update public.templates
set demo_config_json = jsonb_set(demo_config_json, '{khmerName}', '"អាតឺលីយ៉េ ភ្លុកដំរី"'::jsonb)
where slug = 'atelier-ivory';

update public.templates
set demo_config_json = jsonb_set(demo_config_json, '{khmerName}', '"ពាក្យសន្យា ម៉ូណូក្រូម"'::jsonb)
where slug = 'monochrome-vows';

update public.templates
set demo_config_json = jsonb_set(demo_config_json, '{khmerName}', '"ផ្កាព្យូនីរីក"'::jsonb)
where slug = 'blossom-peony';

update public.templates
set demo_config_json = jsonb_set(demo_config_json, '{khmerName}', '"សាំប៉ាញរាជវង្ស"'::jsonb)
where slug = 'imperial-champagne';

-- 3. Add optional Cambodian wedding ceremony fields to public.invitations
alter table public.invitations
  add column if not exists khmer_lunar_date text,
  add column if not exists dress_code_kh text,
  add column if not exists dress_code_en text,
  add column if not exists parking_info_kh text,
  add column if not exists parking_info_en text,
  add column if not exists rsvp_deadline text,
  add column if not exists livestream_url text,
  add column if not exists thank_you_kh text,
  add column if not exists thank_you_en text;
