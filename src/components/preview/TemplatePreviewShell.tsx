"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  SAMPLE_COUPLES,
  type PreviewTemplateConfig,
} from "@/data/preview-templates";
import { fetchSiteContentBrowser } from "@/lib/supabase/queries";
import {
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATE_ROWS,
  type PricingPackageRow,
  type SiteSettingsRow,
  type TemplateRow,
} from "@/lib/supabase/types";
import { usePersistedLang } from "@/lib/i18n/persistence";
import { PreviewControlBar } from "./PreviewControlBar";
import { InvitationExperience } from "./InvitationExperience";
import { QuickOrderDrawer } from "@/components/QuickOrderDrawer";

interface TemplatePreviewShellProps {
  template: PreviewTemplateConfig;
}

export function TemplatePreviewShell({ template }: TemplatePreviewShellProps) {
  const [lang, handleToggleLang] = usePersistedLang();
  const [viewportMode, setViewportMode] = useState<"mobile" | "desktop">(
    "mobile"
  );
  const [coupleId, setCoupleId] = useState<string>(template.defaultCoupleId);
  const [coverOpen, setCoverOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [templates, setTemplates] = useState<TemplateRow[]>(
    DEFAULT_TEMPLATE_ROWS
  );
  const [pricingPackages, setPricingPackages] = useState<PricingPackageRow[]>(
    DEFAULT_PRICING_PACKAGES
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRow>(
    DEFAULT_SITE_SETTINGS
  );

  useEffect(() => {
    let active = true;
    void fetchSiteContentBrowser().then((content) => {
      if (!active) return;
      setTemplates(content.templates);
      setPricingPackages(content.pricingPackages);
      setSiteSettings(content.siteSettings);
    });
    return () => {
      active = false;
    };
  }, []);

  const selectedCouple =
    SAMPLE_COUPLES.find((c) => c.id === coupleId) ?? SAMPLE_COUPLES[0];

  const handleOpenCover = () => {
    setCoverOpen(true);
    setMusicPlaying(true);
  };

  const handleReplayCover = () => {
    setCoverOpen(false);
    setMusicPlaying(false);
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col pb-10 relative overflow-x-hidden">
      {/* Subtle Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(198,161,91,0.12),transparent_55%)]"
      />

      {/* Top Floating Control Bar */}
      <PreviewControlBar
        template={template}
        viewportMode={viewportMode}
        onChangeViewport={setViewportMode}
        selectedCouple={selectedCouple}
        onChangeCouple={setCoupleId}
        onReplayCover={handleReplayCover}
        onUseTemplate={() => setOrderModalOpen(true)}
        lang={lang}
        onToggleLang={handleToggleLang}
      />

      {/* Interactive Preview Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 pt-6">
        <motion.div
          layout
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={
            viewportMode === "mobile"
              ? "w-full max-w-[390px] sm:w-[412px] rounded-[46px] bg-emerald-dark p-[11px] shadow-[0_32px_80px_rgba(15,46,39,0.32)] ring-1 ring-gold/45 select-none touch-pan-y"
              : "w-full max-w-5xl rounded-[28px] bg-emerald-dark p-2.5 shadow-[0_28px_72px_rgba(15,46,39,0.26)] ring-1 ring-gold/35 select-none"
          }
        >
          {/* Realistic Device Header Chrome */}
          {viewportMode === "mobile" ? (
            <div className="flex items-center justify-between px-6 py-2 text-[11px] font-semibold text-ivory/80">
              <span>9:41</span>
              <div className="h-5 w-24 rounded-full bg-black/90 border border-white/10" />
              <span className="text-[10px] text-gold-light">5G</span>
            </div>
          ) : (
            <div className="flex items-center justify-between px-4 py-2 text-xs text-ivory/70">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
              </div>
              <div className="rounded-full bg-white/10 px-4 py-1 text-[11px] text-ivory/80 font-mono">
                preview/{template.slug}
              </div>
              <span className="text-[10px] uppercase tracking-wider text-gold-light">
                {template.name}
              </span>
            </div>
          )}

          {/* Inner Interactive Viewport */}
          <div
            className={`relative overflow-hidden ${
              viewportMode === "mobile"
                ? "h-[760px] max-h-[80vh] w-full rounded-[34px]"
                : "h-[780px] max-h-[82vh] w-full rounded-[20px]"
            }`}
          >
            <InvitationExperience
              template={template}
              couple={selectedCouple}
              viewportMode={viewportMode}
              coverOpen={coverOpen}
              onOpenCover={handleOpenCover}
              musicPlaying={musicPlaying}
              onToggleMusic={() => setMusicPlaying((prev) => !prev)}
              lang={lang}
            />
          </div>
        </motion.div>

        <p className="mt-4 text-center text-xs text-muted">
          គំរូសាកល្បង / Interactive Demo — Open the cover, browse the photo
          gallery, test demo RSVP, and preview the KHQR card (demo only)
        </p>
      </main>

      {/* Interactive Quick Order / Customize Anhcheunh Drawer */}
      <QuickOrderDrawer
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        templates={templates}
        pricingPackages={pricingPackages}
        siteSettings={siteSettings}
        initialTemplateTitle={template.name}
        initialPackageName={template.tier}
        lang={lang}
      />
    </div>
  );
}
