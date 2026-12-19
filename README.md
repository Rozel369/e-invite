# Anhcheunh (អញ្ជើញ) — ធៀបការឌីជីថលប្រណីត

Bilingual Khmer & English luxury digital wedding invitation platform for Cambodia, built with Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Postgres + Auth + Storage), and Telegram Bot notifications.

## Brand Identity

- **Name:** Anhcheunh (`អញ្ជើញ`)
- **Tagline (EN):** Digital Wedding Invitation
- **Tagline (KH):** ធៀបការឌីជីថលប្រណីត
- **Palette:** Emerald `#153F35` (primary) · Gold `#C8A35C` (accent) · Ivory `#F5EFDD` (background) · Charcoal `#1C1B1A` (text)
- **Single source of truth:** [`src/lib/brand.ts`](src/lib/brand.ts)
- **Web brand assets:** `public/brand/` (transparent logos, on-dark logos, mono variants, icons, 512px PNG, Apple Touch Icon, 1200×630 OG image)
- **Original source SVGs:** `docs/brand-source/`

## Features

- **Khmer-first bilingual storefront** with live `ខ្មែរ / EN` toggle
- **8 matched invitation templates** with deterministic `sort_order`, editorial cover artwork, and individual `/preview/[slug]` demos
- **Editorial masonry photo gallery + lightbox** (keyboard accessible)
- **Live couple invitations** at `/i/[slug]` with `?to=` guest personalization (Premium+), formal elder wording, Khmer lunar date, multi-ceremony schedule, dress code/parking/RSVP deadline/livestream cards, thank-you section, and larger-text elder mode
- **Privacy-safe `rsvps` table** (public INSERT-only) with Admin CSV export (formula-injection protected)
- **Tier-enforced Quick Order drawer** deriving prices & 50% deposit strictly from database rows, with KHQR deposit handoff and one-click Telegram summary
- **Security & SEO:** fail-closed `ADMIN_EMAILS`, JWT `app_metadata.role = 'admin'` RLS policies, rate limiting, honeypot, security headers, `metadataBase` from `NEXT_PUBLIC_SITE_URL`, canonical URLs, Organization JSON-LD, dynamic OG images, `sitemap.xml`, `robots.txt` (`noindex` on `/admin`, `/login`, `/i/[slug]`), branded favicon, and branded 404

## Environment Variables (Names Only)

Configure locally in `.env.local` and in Vercel Project Settings:

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable/anon key |
| `NEXT_PUBLIC_SITE_URL` | Public (optional) | Canonical site URL (falls back to current Vercel URL when unset) |
| `ADMIN_EMAILS` | Server-only | Comma-separated admin emails (fails closed if unset; never use `NEXT_PUBLIC_`) |
| `TELEGRAM_BOT_TOKEN` | Server-only | BotFather token for instant order notifications |
| `TELEGRAM_ADMIN_CHAT_ID` | Server-only | Target Telegram chat ID for admin order alerts |

## Supabase Setup

1. Disable public sign-ups in **Supabase Dashboard → Authentication → Providers → Email → Allow new users to sign up (OFF)**.
2. Run SQL migrations in order in **Supabase SQL Editor**:
   - `supabase/migrations/20261219_phase0_security_rls.sql`
   - `supabase/migrations/20261219_phase1_invitations_rsvps.sql`
   - `supabase/migrations/20261219_phase3_khmer_and_ceremony.sql`
   - `supabase/migrations/20261219_rebrand_anhcheunh.sql`
   *(For a brand-new database, run `supabase/schema.sql` directly.)*
3. Note: The Supabase Storage bucket name `e-invite-media` is intentionally preserved to avoid breaking existing media URLs.
4. Grant admin access to your account, then sign out & sign back in so the JWT refreshes:
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where lower(email) = lower('YOUR_ADMIN_EMAIL_HERE');
   ```
5. Upload your official KHQR image and real contact phone in `/admin → Hero & Site Settings`.

## Scripts

```bash
npm run dev     # Start local dev server
npm run lint    # ESLint checks
npm test        # Unit tests (Node built-in test runner)
npm run build   # Production Next.js build
```

## Legal Pages

- `/terms` — Terms of Service
- `/privacy` — Privacy Policy
- `/refund` — Refund Policy
