import { Suspense } from "react";
import { LandingPageClient } from "@/components/LandingPageClient";
import { fetchPublicSiteContentServer } from "@/lib/supabase/server-queries";

async function HomeContent() {
  const initialContent = await fetchPublicSiteContentServer();
  return <LandingPageClient initialContent={initialContent} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingPageClient />}>
      <HomeContent />
    </Suspense>
  );
}
