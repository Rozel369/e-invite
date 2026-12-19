import Link from "next/link";
import { Loader2 } from "lucide-react";
import { BRAND } from "@/lib/brand";

export default function Loading() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col items-center justify-center gap-4 px-5">
      <Link href="/" className="inline-flex flex-col items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BRAND.assets.iconTransparent}
          alt={BRAND.name}
          width={56}
          height={53}
          className="h-12 w-auto object-contain"
        />
        <span className="font-serif text-base font-semibold tracking-wide text-emerald">
          {BRAND.name}
        </span>
      </Link>
      <div className="inline-flex items-center gap-2 text-xs text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-emerald" />
        <span className="font-khmer">
          កំពុងផ្ទុក... / Loading {BRAND.name}...
        </span>
      </div>
    </div>
  );
}
