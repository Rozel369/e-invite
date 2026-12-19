-- ============================================================================
-- Phase 0 Security Migration: Admin-only RLS via app_metadata.role = 'admin'
-- ============================================================================
-- Strategy chosen: JWT `app_metadata` claim (`role = 'admin'`).
-- Why: `raw_app_meta_data` can ONLY be modified by `service_role` or the
-- Supabase SQL Editor — end users can NEVER edit it (unlike `user_metadata`).
--
-- IMPORTANT MANUAL STEPS (run in Supabase Dashboard -> SQL Editor):
-- 1. Disable public sign-ups in Supabase Dashboard -> Authentication ->
--    Providers -> Email -> toggle "Allow new users to sign up" OFF.
-- 2. Grant admin role to your studio admin email(s), then sign out & back in
--    so the new JWT claim takes effect:
--
--      update auth.users
--      set raw_app_meta_data =
--        coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--      where lower(email) = lower('YOUR_ADMIN_EMAIL_HERE');
-- ============================================================================

-- Ensure explicit least-privilege grants
grant usage on schema public to anon, authenticated;
grant select on public.templates, public.pricing_packages, public.site_settings to anon, authenticated;
grant insert, update, delete on public.templates, public.pricing_packages, public.site_settings to authenticated;
grant insert on public.orders_rsvps to anon, authenticated;
grant select, update, delete on public.orders_rsvps to authenticated;

-- Templates: public read, admin-only write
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

-- Pricing Packages: public read, admin-only write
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

-- Site Settings: public read, admin-only write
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

-- Orders: public INSERT only, admin-only SELECT/UPDATE/DELETE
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

-- Storage ("e-invite-media"): public read, admin-only write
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
