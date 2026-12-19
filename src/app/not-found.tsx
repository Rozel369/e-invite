import Link from "next/link";
import { Sparkles, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex items-center justify-center px-5 py-16">
      <div className="max-w-md w-full rounded-[32px] border border-gold/35 bg-ivory p-8 sm:p-10 text-center shadow-[0_24px_60px_rgba(28,27,26,0.08)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-charcoal text-gold-light border border-gold/40">
          <Sparkles className="h-6 w-6 text-gold" />
        </div>
        <p className="mt-5 font-serif text-6xl font-semibold text-gold-dark">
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
          សូមត្រឡប់ទៅទំព័រដើមដើម្បីមើលគំរូធៀបការ។
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-charcoal px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-charcoal-soft transition-colors"
        >
          <Home className="h-4 w-4 text-gold" />
          <span className="font-khmer">ត្រឡប់ទៅទំព័រដើម / Home</span>
        </Link>
      </div>
    </div>
  );
}
