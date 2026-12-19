"use client";

import { useState, useEffect } from "react";
import { Sparkles, Send } from "lucide-react";
import { type WeddingTemplate } from "@/data/landing-data";
import { type SiteLang } from "@/lib/i18n/translations";
import { DEFAULT_TELEGRAM_HANDLE } from "@/lib/telegram/format";
import { getAdminSessionAction } from "@/app/actions/auth";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { fetchSiteContentBrowser } from "@/lib/supabase/queries";
import {
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEMPLATE_ROWS,
  type PricingPackageRow,
  type SiteContentData,
  type SiteSettingsRow,
  type TemplateRow,
} from "@/lib/supabase/types";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { FeaturesSection } from "./FeaturesSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { TemplateGallery } from "./TemplateGallery";
import { PricingSection } from "./PricingSection";
import { FaqSection } from "./FaqSection";
import { ClosingCtaSection } from "./ClosingCtaSection";
import { Footer } from "./Footer";
import { QuickOrderDrawer } from "./QuickOrderDrawer";
import { AdminEditToolbar } from "./admin/AdminEditToolbar";
import { SiteSettingsModal } from "./admin/SiteSettingsModal";
import { TemplateEditorModal } from "./admin/TemplateEditorModal";
import { PricingEditorModal } from "./admin/PricingEditorModal";

interface LandingPageClientProps {
  initialContent?: SiteContentData;
}

export function LandingPageClient({ initialContent }: LandingPageClientProps) {
  const [lang, setLang] = useState<SiteLang>("kh");
  const [templates, setTemplates] = useState<TemplateRow[]>(
    initialContent?.templates ?? DEFAULT_TEMPLATE_ROWS
  );
  const [pricingPackages, setPricingPackages] = useState<PricingPackageRow[]>(
    initialContent?.pricingPackages ?? DEFAULT_PRICING_PACKAGES
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettingsRow>(
    initialContent?.siteSettings ?? DEFAULT_SITE_SETTINGS
  );

  const [selectedTemplate, setSelectedTemplate] =
    useState<WeddingTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] =
    useState<WeddingTemplate | null>(null);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
  const [orderInitialTemplate, setOrderInitialTemplate] = useState<
    string | null
  >(null);
  const [orderInitialPackage, setOrderInitialPackage] = useState<string | null>(
    null
  );

  // Admin Auth & Front-End Edit Mode State
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);

  // Editor Modals State
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateRow | null>(
    null
  );
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] =
    useState<PricingPackageRow | null>(null);

  useEffect(() => {
    let active = true;

    if (!initialContent) {
      void fetchSiteContentBrowser().then((content) => {
        if (!active) return;
        setTemplates(content.templates);
        setPricingPackages(content.pricingPackages);
        setSiteSettings(content.siteSettings);
      });
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) return () => { active = false; };

    void getAdminSessionAction().then((session) => {
      if (!active) return;
      setAdminEmail(session.isAdmin ? session.email : null);
      if (
        session.isAdmin &&
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("edit") === "1"
      ) {
        setEditMode(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      if (!active) return;
      void getAdminSessionAction().then((session) => {
        if (!active) return;
        setAdminEmail(session.isAdmin ? session.email : null);
        if (!session.isAdmin) setEditMode(false);
      });
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [initialContent]);

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAdminEmail(null);
    setEditMode(false);
  };

  const handleDeleteTemplate = async (row: TemplateRow) => {
    const confirmed = window.confirm(
      `Delete template "${row.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("templates")
      .delete()
      .eq("id", row.id);
    if (!error) {
      setTemplates((prev) => prev.filter((item) => item.id !== row.id));
    }
  };

  const handleOrderFromTemplate = (template: WeddingTemplate) => {
    setSelectedTemplate(template);
    setPreviewTemplate(null);
    setOrderInitialTemplate(template.name);
    setOrderInitialPackage(template.tier);
    setOrderDrawerOpen(true);
  };

  const handleOrderFromPackage = (pkg: PricingPackageRow) => {
    setOrderInitialTemplate(selectedTemplate?.name ?? null);
    setOrderInitialPackage(pkg.name_en);
    setOrderDrawerOpen(true);
  };

  const isAdmin = Boolean(adminEmail);
  const isEditModeActive = isAdmin && editMode;

  const handleOpenQuickOrder = () => {
    setOrderInitialTemplate(selectedTemplate?.name ?? null);
    setOrderInitialPackage(selectedTemplate?.tier ?? null);
    setOrderDrawerOpen(true);
  };

  const handleToggleLang = () =>
    setLang((prev) => (prev === "kh" ? "en" : "kh"));

  const tgHandle =
    (siteSettings.telegram_username || DEFAULT_TELEGRAM_HANDLE)
      .trim()
      .replace(/^@/, "") || DEFAULT_TELEGRAM_HANDLE;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-charcoal pb-20 md:pb-0">
      <Navbar
        isAdmin={isAdmin}
        onOpenOrder={handleOpenQuickOrder}
        lang={lang}
        onToggleLang={handleToggleLang}
      />
      <main id="main-content" className="flex-1">
        <HeroSection
          siteSettings={siteSettings}
          editMode={isEditModeActive}
          onEditHero={() => setHeroModalOpen(true)}
          lang={lang}
        />
        <FeaturesSection lang={lang} />
        <HowItWorksSection onOpenOrder={handleOpenQuickOrder} lang={lang} />
        <TemplateGallery
          templates={templates}
          selectedTemplate={selectedTemplate}
          onSelectTemplate={setSelectedTemplate}
          onOrderTemplate={handleOrderFromTemplate}
          previewTemplate={previewTemplate}
          onClosePreview={() => setPreviewTemplate(null)}
          editMode={isEditModeActive}
          onAddTemplate={() => {
            setEditingTemplate(null);
            setTemplateModalOpen(true);
          }}
          onEditTemplate={(row) => {
            setEditingTemplate(row);
            setTemplateModalOpen(true);
          }}
          onDeleteTemplate={handleDeleteTemplate}
          lang={lang}
        />
        <PricingSection
          pricingPackages={pricingPackages}
          siteSettings={siteSettings}
          selectedTemplate={selectedTemplate}
          editMode={isEditModeActive}
          onAddPackage={() => {
            setEditingPackage(null);
            setPricingModalOpen(true);
          }}
          onEditPackage={(pkg) => {
            setEditingPackage(pkg);
            setPricingModalOpen(true);
          }}
          onOrderPackage={handleOrderFromPackage}
          lang={lang}
        />
        <FaqSection lang={lang} />
        <ClosingCtaSection
          telegramUsername={siteSettings.telegram_username}
          onOpenOrder={handleOpenQuickOrder}
          lang={lang}
        />
      </main>
      <Footer siteSettings={siteSettings} lang={lang} />

      {/* Sticky Mobile Order Bar — paired with pb-20 on root so it never covers content */}
      {!isEditModeActive && !orderDrawerOpen && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-ivory/95 backdrop-blur-lg px-4 py-2.5 flex items-center gap-2.5 shadow-[0_-8px_24px_rgba(28,27,26,0.08)]">
          <button
            type="button"
            onClick={handleOpenQuickOrder}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-charcoal py-3 px-4 text-xs font-semibold text-ivory shadow-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span className={lang === "kh" ? "font-khmer" : ""}>
              {lang === "kh" ? "បញ្ជាទិញឥឡូវនេះ" : "Order Now"}
            </span>
          </button>
          <a
            href={`https://t.me/${tgHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on Telegram"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal shadow-xs"
          >
            <Send className="h-4 w-4" />
          </a>
        </div>
      )}

      {/* Interactive Quick Order / Customize Anhcheunh Drawer */}
      <QuickOrderDrawer
        open={orderDrawerOpen}
        onClose={() => setOrderDrawerOpen(false)}
        templates={templates}
        pricingPackages={pricingPackages}
        siteSettings={siteSettings}
        initialTemplateTitle={orderInitialTemplate}
        initialPackageName={orderInitialPackage}
        lang={lang}
      />

      {/* Floating Front-End Admin Edit Mode Toolbar */}
      {isAdmin && adminEmail && (
        <AdminEditToolbar
          adminEmail={adminEmail}
          editMode={editMode}
          onToggleEditMode={() => setEditMode((prev) => !prev)}
          onOpenHeroEditor={() => setHeroModalOpen(true)}
          onOpenNewTemplate={() => {
            setEditingTemplate(null);
            setTemplateModalOpen(true);
          }}
          onSignOut={handleSignOut}
        />
      )}

      {/* Admin Modals */}
      <SiteSettingsModal
        open={heroModalOpen}
        settings={siteSettings}
        onClose={() => setHeroModalOpen(false)}
        onSaved={(saved) => setSiteSettings(saved)}
      />

      <TemplateEditorModal
        open={templateModalOpen}
        template={editingTemplate}
        onClose={() => setTemplateModalOpen(false)}
        onSaved={(saved, isNew) => {
          setTemplates((prev) =>
            isNew
              ? [saved, ...prev]
              : prev.map((item) => (item.id === saved.id ? saved : item))
          );
        }}
        onDeleted={(id) =>
          setTemplates((prev) => prev.filter((item) => item.id !== id))
        }
      />

      <PricingEditorModal
        open={pricingModalOpen}
        pkg={editingPackage}
        onClose={() => setPricingModalOpen(false)}
        onSaved={(saved, isNew) => {
          setPricingPackages((prev) => {
            const next = isNew
              ? [...prev, saved]
              : prev.map((item) => (item.id === saved.id ? saved : item));
            return next.sort((a, b) => a.sort_order - b.sort_order);
          });
        }}
        onDeleted={(id) =>
          setPricingPackages((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </div>
  );
}
