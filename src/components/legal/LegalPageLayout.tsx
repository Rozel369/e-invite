import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/brand";

interface LegalPageLayoutProps {
  titleKh: string;
  titleEn: string;
  updatedAt: string;
  children: React.ReactNode;
}

export function LegalPageLayout({
  titleKh,
  titleEn,
  updatedAt,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col">
      <header className="sticky top-0 z-40 glass-nav border-b border-gold/20 py-4">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.assets.iconTransparent}
              alt={BRAND.name}
              width={36}
              height={34}
              className="h-8 w-auto object-contain"
            />
            <span className="font-serif text-lg font-semibold text-emerald">
              {BRAND.name}
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-ivory px-4 py-1.5 text-xs font-semibold text-charcoal hover:border-gold transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-gold-dark" />
            <span>ត្រឡប់ទៅទំព័រដើម / Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-12 sm:py-16">
        <div className="rounded-[28px] border border-gold/25 bg-ivory p-7 sm:p-11 shadow-[0_12px_36px_rgba(28,27,26,0.05)]">
          <p className="font-khmer-display text-lg text-gold-dark">{titleKh}</p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-charcoal">
            {titleEn}
          </h1>
          <p className="mt-2 text-xs text-muted">
            ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ / Last updated: {updatedAt}
          </p>

          <div className="mt-8 space-y-6 text-sm text-charcoal/85 leading-relaxed border-t border-gold/20 pt-8">
            {children}
          </div>

          <div className="mt-10 pt-6 border-t border-gold/20 flex flex-wrap gap-4 text-xs font-semibold text-gold-dark">
            <Link href="/terms" className="hover:underline">
              លក្ខខណ្ឌសេវាកម្ម / Terms
            </Link>
            <Link href="/privacy" className="hover:underline">
              គោលការណ៍ឯកជនភាព / Privacy
            </Link>
            <Link href="/refund" className="hover:underline">
              គោលការណ៍បង្វិលប្រាក់ / Refund
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
