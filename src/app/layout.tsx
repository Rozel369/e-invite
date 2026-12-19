import type { Metadata } from "next";
import {
  Kantumruy_Pro,
  Moul,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "E-Invite | ធៀបការឌីជីថលប្រណីត — Luxury Digital Wedding Invitations Cambodia",
    template: "%s | E-Invite",
  },
  description:
    "ធៀបការឌីជីថលពីរភាសា (ខ្មែរ & អង់គ្លេស) ភ្ជាប់មកជាមួយ RSVP, Google Maps, កម្រងរូបភាព, នាឡិការាប់ថយក្រោយ, តន្ត្រី និង KHQR ចំណងដៃ។",
  keywords: [
    "ធៀបការឌីជីថល",
    "Khmer Wedding E-Invitation",
    "Cambodia Wedding",
    "KHQR Wedding Gift",
    "Digital RSVP Cambodia",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "km_KH",
    alternateLocale: ["en_US"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "E-Invite | ធៀបការឌីជីថលប្រណីត",
    description:
      "ធៀបការឌីជីថលពីរភាសា (ខ្មែរ & អង់គ្លេស) — RSVP, Google Maps, តន្ត្រី និង KHQR (Premium+)។",
  },
  twitter: {
    card: "summary_large_image",
    title: "E-Invite | ធៀបការឌីជីថលប្រណីត",
    description:
      "Bilingual Khmer & English digital wedding invitations crafted for modern celebrations in Cambodia.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="km"
      className={`${kantumruyPro.variable} ${moul.variable} ${playfairDisplay.variable} ${plusJakartaSans.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-cream text-charcoal font-sans selection:bg-gold/25 selection:text-charcoal overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-charcoal focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-ivory focus:shadow-lg"
        >
          រំលងទៅមាតិកាសំខាន់ / Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
