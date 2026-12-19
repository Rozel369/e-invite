"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles, LayoutDashboard } from "lucide-react";

const NAV_LINKS = [
  { label: "Templates", href: "#templates" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

interface NavbarProps {
  isAdmin?: boolean;
}

export function Navbar({ isAdmin = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "glass-nav border-b border-gold/20 shadow-[0_8px_32px_rgba(28,27,26,0.06)] py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-3 focus:outline-none">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-gold-light border border-gold/40 shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-gold" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-semibold tracking-wide text-charcoal">
              E-Invite
            </span>
            <span className="font-khmer text-[10px] tracking-wider text-gold-dark mt-0.5">
              ធៀបការឌីជីថល
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative text-sm font-medium text-charcoal/80 hover:text-charcoal transition-colors py-1 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {isAdmin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-gold-light border border-gold/40 shadow-xs transition-all duration-300 hover:bg-charcoal-soft"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-gold" />
              <span>Admin Dashboard</span>
            </Link>
          ) : (
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-ivory shadow-xs transition-all duration-300 hover:bg-charcoal-soft"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              <span>បញ្ជាទិញ / Order</span>
            </a>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-ivory/80 text-charcoal"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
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
                  className="py-2 text-base font-medium text-charcoal/90 hover:text-gold-dark border-b border-gold/10 last:border-b-0"
                >
                  {item.label}
                </a>
              ))}
              {isAdmin ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-sm font-medium text-ivory shadow-sm"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-gold" />
                  <span>Admin Dashboard</span>
                </Link>
              ) : (
                <a
                  href="#pricing"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-sm font-medium text-ivory shadow-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  <span>បញ្ជាទិញ / Order Now</span>
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
