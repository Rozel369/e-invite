import Link from "next/link";
import { Home } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex items-center justify-center px-5 py-16">
      <div className="max-w-md w-full rounded-[32px] border border-gold/40 bg-ivory p-8 sm:p-10 text-center shadow-[0_24px_60px_rgba(21,63,53,0.1)]">
        <Link
          href="/"
          className="mx-auto inline-flex flex-col items-center gap-2 focus:outline-none"
          aria-label={`${BRAND.name} Home`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND.assets.iconTransparent}
            alt={BRAND.name}
            width={64}
            height={61}
            className="h-14 w-auto object-contain"
          />
          <span className="font-serif text-sm font-semibold tracking-wide text-emerald">
            {BRAND.name} • {BRAND.khmerName}
          </span>
        </Link>

        <p className="mt-5 font-serif text-6xl font-semibold text-emerald">
          404
        </p>
        <h1 className="mt-3 font-khmer-display text-xl text-charcoal">
          រកមិនឃើញទំព័រនេះទេ
        </h1>
        <p className="mt-1 font-serif text-lg text-charcoal/80">
          Page Not Found
        </p>
        <p className="mt-3 font-khmer text-xs sm:text-sm text-muted leading-relaxed">
          ទំព័រដែលអ្នកកំពុងស្វែងរកប្រហែលជាត្រូវបានផ្លាស់ប្តូរ ឬលុបចេញ។
          សូមត្រឡប់ទៅទំព័រដើម {BRAND.name} ដើម្បីមើលគំរូធៀបការ។
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-emerald px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-emerald-soft transition-colors"
        >
          <Home className="h-4 w-4 text-gold-light" />
          <span className="font-khmer">ត្រឡប់ទៅទំព័រដើម / Home</span>
        </Link>
      </div>
    </div>
  );
}
