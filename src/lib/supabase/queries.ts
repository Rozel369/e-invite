"use client";

import { createBrowserSupabaseClient } from "./client";
import {
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATE_ROWS,
  normalizeFeaturesArray,
  type PricingPackageRow,
  type SiteContentData,
  type SiteSettingsRow,
  type TemplateRow,
} from "./types";

export async function fetchSiteContentBrowser(): Promise<SiteContentData> {
  const supabase = createBrowserSupabaseClient();
  if (!supabase) {
    return {
      templates: DEFAULT_TEMPLATE_ROWS,
      pricingPackages: DEFAULT_PRICING_PACKAGES,
      siteSettings: DEFAULT_SITE_SETTINGS,
    };
  }

  const [templatesRes, pricingRes, settingsRes] = await Promise.all([
    supabase
      .from("templates")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("pricing_packages")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const templates: TemplateRow[] =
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
    templates,
    pricingPackages,
    siteSettings,
  };
}
