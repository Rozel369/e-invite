import type { Metadata } from "next";
import {
  Kantumruy_Pro,
  Moul,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { BRAND } from "@/lib/brand";
import "./globals.css";

// Trimmed font weights to only what is rendered on screen
const kantumruyPro = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["khmer", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const moul = Moul({
  variable: "--font-moul",
  subsets: ["khmer", "latin"],
  weight: ["400"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: BRAND.seoTitle,
    template: `%s | ${BRAND.name}`,
  },
  description: `${BRAND.seoDescriptionKh} ${BRAND.seoDescriptionEn}`,
  keywords: [...BRAND.keywords],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "km_KH",
    alternateLocale: ["en_US"],
    url: BRAND.siteUrl,
    siteName: BRAND.name,
    title: BRAND.seoTitle,
    description: `${BRAND.taglineKh} — Bilingual Khmer & English digital wedding invitations with RSVP, Google Maps, music, and KHQR.`,
    images: [
      {
        url: BRAND.assets.ogImage,
        width: 1200,
        height: 630,
        alt: `${BRAND.name} (${BRAND.khmerName}) — ${BRAND.taglineEn}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.seoTitle,
    description: BRAND.seoDescriptionEn,
    images: [BRAND.assets.ogImage],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: BRAND.name,
  alternateName: BRAND.khmerName,
  url: BRAND.siteUrl,
  logo: `${BRAND.siteUrl}${BRAND.assets.icon512}`,
  description: BRAND.seoDescriptionEn,
  // TODO(owner): Add Facebook / Instagram / TikTok URLs to sameAs once official pages are live.
  sameAs: [BRAND.socials.telegramUrl],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="km"
      className={`${kantumruyPro.variable} ${moul.variable} ${playfairDisplay.variable} ${plusJakartaSans.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-cream text-charcoal font-sans selection:bg-gold/30 selection:text-charcoal overflow-x-hidden">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-emerald focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ivory focus:shadow-lg"
        >
          រំលងទៅមាតិកាសំខាន់ / Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
