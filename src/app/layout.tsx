import type { Metadata } from "next";
import {
  Kantumruy_Pro,
  Moul,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const kantumruyPro = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["khmer", "latin"],
  weight: ["300", "400", "500", "600", "700"],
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
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "E-Invite | Luxury Online Wedding E-Invitations — ធៀបការឌីជីថលទំនើប",
  description:
    "Create timeless bilingual Khmer & English online wedding invitations with Digital RSVP, Google Maps, background music, photo gallery, live countdown, and KHQR gift integration.",
  keywords: [
    "Wedding E-Invitation",
    "Cambodia Wedding",
    "Khmer E-Invite",
    "ធៀបការឌីជីថល",
    "KHQR Wedding Gift",
    "Digital RSVP",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${kantumruyPro.variable} ${moul.variable} ${playfairDisplay.variable} ${plusJakartaSans.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-cream text-charcoal font-sans selection:bg-gold/25 selection:text-charcoal overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
