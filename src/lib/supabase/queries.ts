"use client";

import { createBrowserSupabaseClient } from "./client";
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

export async function fetchSiteContentBrowser(): Promise<SiteContentData> {
  const supabase = createBrowserSupabaseClient();
  if (!supabase) {
    return {
      templates: sortTemplatesDeterministically(DEFAULT_TEMPLATE_ROWS),
      pricingPackages: DEFAULT_PRICING_PACKAGES,
      siteSettings: DEFAULT_SITE_SETTINGS,
    };
  }

  const [templatesRes, pricingRes, settingsRes] = await Promise.all([
    supabase.from("templates").select("*").order("slug", { ascending: true }),
    supabase
      .from("pricing_packages")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  const rawTemplates: TemplateRow[] =
    !templatesRes.error && templatesRes.data && templatesRes.data.length > 0
      ? (templatesRes.data as TemplateRow[])
      : DEFAULT_TEMPLATE_ROWS;

  // Deterministic order everywhere: sort_order asc, slug asc
  const templates = sortTemplatesDeterministically(rawTemplates);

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
