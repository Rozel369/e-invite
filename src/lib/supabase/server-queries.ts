import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";
import {
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATE_ROWS,
  normalizeFeaturesArray,
  sortTemplatesDeterministically,
  type PricingPackageRow,
  type SiteContentData,
  type SiteSettingsRow,
  type TemplateRow,
} from "./types";

/**
 * Fetches public site catalog data on the server (RSC) without reading cookies,
 * so the first HTML paint includes real database content with zero layout shift.
 * Logs explicitly whenever static defaults fallback is used.
 */
export async function fetchPublicSiteContentServer(): Promise<SiteContentData> {
  if (!isSupabaseConfigured()) {
    console.warn(
      "[fetchPublicSiteContentServer] Supabase not configured — falling back to static defaults."
    );
    return {
      templates: sortTemplatesDeterministically(DEFAULT_TEMPLATE_ROWS),
      pricingPackages: DEFAULT_PRICING_PACKAGES,
      siteSettings: DEFAULT_SITE_SETTINGS,
    };
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [templatesRes, pricingRes, settingsRes] = await Promise.all([
      supabase.from("templates").select("*").order("slug", { ascending: true }),
      supabase
        .from("pricing_packages")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    if (templatesRes.error || !templatesRes.data?.length) {
      console.warn(
        "[fetchPublicSiteContentServer] templates fallback used:",
        templatesRes.error?.message ?? "empty result"
      );
    }
    if (pricingRes.error || !pricingRes.data?.length) {
      console.warn(
        "[fetchPublicSiteContentServer] pricing_packages fallback used:",
        pricingRes.error?.message ?? "empty result"
      );
    }
    if (settingsRes.error || !settingsRes.data) {
      console.warn(
        "[fetchPublicSiteContentServer] site_settings fallback used:",
        settingsRes.error?.message ?? "empty result"
      );
    }

    const rawTemplates: TemplateRow[] =
      !templatesRes.error && templatesRes.data && templatesRes.data.length > 0
        ? (templatesRes.data as TemplateRow[])
        : DEFAULT_TEMPLATE_ROWS;

    const pricingPackages: PricingPackageRow[] =
      !pricingRes.error && pricingRes.data && pricingRes.data.length > 0
        ? (pricingRes.data as PricingPackageRow[]).map((pkg) => ({
            ...pkg,
            price: Number(pkg.price),
            features_array: normalizeFeaturesArray(pkg.features_array),
          }))
        : DEFAULT_PRICING_PACKAGES;

    const siteSettings: SiteSettingsRow =
      !settingsRes.error && settingsRes.data
        ? (settingsRes.data as SiteSettingsRow)
        : DEFAULT_SITE_SETTINGS;

    return {
      templates: sortTemplatesDeterministically(rawTemplates),
      pricingPackages,
      siteSettings,
    };
  } catch (err) {
    console.warn(
      "[fetchPublicSiteContentServer] Unexpected error — using static defaults:",
      err instanceof Error ? err.message : err
    );
    return {
      templates: sortTemplatesDeterministically(DEFAULT_TEMPLATE_ROWS),
      pricingPackages: DEFAULT_PRICING_PACKAGES,
      siteSettings: DEFAULT_SITE_SETTINGS,
    };
  }
}
