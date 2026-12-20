import Link from "next/link";
import { BRAND } from "@/lib/brand";

export default function Loading() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col items-center justify-center gap-5 px-5">
      <Link href="/" className="inline-flex flex-col items-center gap-2.5">
        <div className="relative flex h-18 w-18 items-center justify-center rounded-full border border-gold/45 bg-ivory shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND.assets.iconTransparent}
            alt={BRAND.name}
            width={44}
            height={42}
            className="h-10 w-auto object-contain animate-pulse"
          />
        </div>
        <span className="font-serif text-lg font-semibold tracking-wide text-emerald">
          {BRAND.name}
        </span>
      </Link>
      <p className="font-khmer text-sm font-medium text-emerald/85">
        កំពុងផ្ទុក…
      </p>
      <div
        aria-hidden="true"
        className="w-52 space-y-2.5"
      >
        <div className="h-2 w-full rounded-full bg-gold/25 animate-pulse" />
        <div className="h-2 w-3/4 mx-auto rounded-full bg-gold/18 animate-pulse" />
      </div>
    </div>
  );
}
