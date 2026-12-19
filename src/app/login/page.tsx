import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: {
    absolute: `${BRAND.name} Admin`,
  },
  description: `Authorized ${BRAND.name} studio sign-in.`,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
