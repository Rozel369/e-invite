"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles, LayoutDashboard } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { SiteLang } from "@/lib/i18n/translations";

const NAV_LINKS = [
  { labelKh: "មុខងារ", labelEn: "Features", href: "#features" },
  { labelKh: "របៀបបញ្ជាទិញ", labelEn: "How It Works", href: "#how-it-works" },
  { labelKh: "គំរូធៀបការ", labelEn: "Templates", href: "#templates" },
  { labelKh: "តម្លៃ", labelEn: "Pricing", href: "#pricing" },
  { labelKh: "សំណួរ", labelEn: "FAQ", href: "#faq" },
];

interface NavbarProps {
  isAdmin?: boolean;
  onOpenOrder?: () => void;
  lang?: SiteLang;
  onToggleLang?: (next?: SiteLang) => void;
}

export function Navbar({
  isAdmin = false,
  onOpenOrder,
  lang = "kh",
  onToggleLang,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isKh = lang === "kh";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleOrderClick = () => {
    setMobileOpen(false);
    if (onOpenOrder) {
      onOpenOrder();
    } else {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-ivory border-b border-gold/30 shadow-[0_8px_28px_rgba(21,63,53,0.08)] py-3"
          : "bg-transparent py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Logo — transparent icon mark on ivory surface */}
        <Link href="/" className="group flex items-center gap-2 sm:gap-2.5 focus:outline-none shrink-0 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND.assets.iconTransparent}
            alt={BRAND.name}
            width={40}
            height={38}
            className="h-8 sm:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col leading-none min-w-0">
            <span className="font-serif text-lg sm:text-xl font-semibold tracking-wide text-emerald truncate">
              {BRAND.name}
            </span>
            <span className="hidden min-[400px]:block font-khmer text-xs font-medium tracking-wide text-bronze mt-0.5 whitespace-nowrap">
              {`${BRAND.khmerName}  •  ${isKh ? "ធៀបការឌីជីថល" : BRAND.taglineEn}`}
            </span>
          </div>
        </Link>

        {/* Desktop Links — exact page section order */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`relative text-sm font-medium text-charcoal/80 hover:text-charcoal transition-colors py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full whitespace-nowrap ${
                isKh ? "font-khmer" : ""
              }`}
            >
              {isKh ? item.labelKh : item.labelEn}
            </a>
          ))}
        </nav>

        {/* Desktop Controls: Segmented Lang Control + Primary Order CTA */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {onToggleLang && (
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-gold/40 bg-ivory/95 p-0.5 shadow-xs"
            >
              <button
                type="button"
                onClick={() => onToggleLang("kh")}
                aria-pressed={isKh}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold font-khmer transition-all whitespace-nowrap ${
                  isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted hover:text-emerald"
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => onToggleLang("en")}
                aria-pressed={!isKh}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-all whitespace-nowrap ${
                  !isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted hover:text-emerald"
                }`}
              >
                EN
              </button>
            </div>
          )}

          {isAdmin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-emerald px-4 py-2.5 text-xs font-semibold text-ivory border border-gold/40 shadow-xs transition-all duration-300 hover:bg-emerald-soft whitespace-nowrap"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-gold-light" />
              <span>Admin</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleOrderClick}
              className="inline-flex items-center gap-2 rounded-full bg-emerald px-5 py-2.5 text-xs sm:text-sm font-semibold text-ivory shadow-xs transition-all duration-300 hover:bg-emerald-soft hover:-translate-y-0.5 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-light" />
              <span className={isKh ? "font-khmer" : ""}>
                {isKh ? "បញ្ជាទិញឥឡូវ" : "Order Now"}
              </span>
            </button>
          )}
        </div>

        {/* Mobile Controls — segmented control + 44px tap targets */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {onToggleLang && (
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-gold/40 bg-ivory/95 p-0.5 shadow-xs"
            >
              <button
                type="button"
                onClick={() => onToggleLang("kh")}
                aria-pressed={isKh}
                className={`min-h-[44px] min-w-[44px] rounded-full px-2.5 text-xs font-semibold font-khmer transition-all whitespace-nowrap ${
                  isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted"
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => onToggleLang("en")}
                aria-pressed={!isKh}
                className={`min-h-[44px] min-w-[44px] rounded-full px-2.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  !isKh
                    ? "bg-emerald text-gold-light shadow-xs"
                    : "text-muted"
                }`}
              >
                EN
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-ivory/90 text-emerald"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="md:hidden overflow-hidden bg-ivory/95 backdrop-blur-xl border-b border-gold/25 shadow-[0_18px_40px_rgba(28,27,26,0.12)]"
          >
            <div className="px-6 py-5 flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 text-base font-medium text-charcoal/90 hover:text-gold-dark border-b border-gold/10 last:border-b-0 ${
                    isKh ? "font-khmer" : ""
                  }`}
                >
                  {isKh ? item.labelKh : item.labelEn}
                </a>
              ))}
              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-emerald px-5 py-3 text-sm font-medium text-ivory shadow-sm"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-gold-light" />
                  <span>Admin Dashboard</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleOrderClick}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-emerald px-5 py-3 text-sm font-medium text-ivory shadow-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                  <span className={isKh ? "font-khmer" : ""}>
                    {isKh ? "បញ្ជាទិញឥឡូវនេះ" : "Order Now"}
                  </span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
