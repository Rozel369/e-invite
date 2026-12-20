import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  isValidPreviewSlug,
  LEGACY_PREVIEW_REDIRECTS,
  PREVIEW_SLUGS,
  PREVIEW_TEMPLATES,
} from "@/data/preview-templates";
import { BRAND } from "@/lib/brand";
import { TemplatePreviewShell } from "@/components/preview/TemplatePreviewShell";

export function generateStaticParams() {
  return [
    ...PREVIEW_SLUGS.map((slug) => ({ slug })),
    ...Object.keys(LEGACY_PREVIEW_REDIRECTS).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({
  params,
}: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const resolved = isValidPreviewSlug(slug)
    ? slug
    : LEGACY_PREVIEW_REDIRECTS[slug];

  if (!resolved) {
    return {
      title: "Template Not Found",
    };
  }

  const template = PREVIEW_TEMPLATES[resolved];
  return {
    title: `${template.name} (${template.khmerName}) — Live Preview`,
    description: template.tagline,
    alternates: {
      canonical: `/preview/${resolved}`,
    },
    openGraph: {
      title: `${template.name} (${template.khmerName}) — ${BRAND.name} Preview`,
      description: template.tagline,
      url: `/preview/${resolved}`,
      type: "website",
      images: [
        {
          url: `/preview/${resolved}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${template.name} — ${BRAND.name} Preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${template.name} (${template.khmerName}) | ${BRAND.name}`,
      description: template.tagline,
      images: [`/preview/${resolved}/opengraph-image`],
    },
  };
}

async function PreviewContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug in LEGACY_PREVIEW_REDIRECTS) {
    redirect(`/preview/${LEGACY_PREVIEW_REDIRECTS[slug]}`);
  }

  if (!isValidPreviewSlug(slug)) {
    notFound();
  }

  const template = PREVIEW_TEMPLATES[slug];
  return <TemplatePreviewShell template={template} />;
}

function PreviewLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center gap-5 px-5 py-12">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/45 bg-ivory shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND.assets.iconTransparent}
            alt={BRAND.name}
            width={40}
            height={38}
            className="h-9 w-auto object-contain animate-pulse"
          />
        </div>
        <p className="font-khmer text-sm font-medium text-emerald">
          កំពុងផ្ទុកគំរូ…
        </p>
      </div>
      <div
        aria-hidden="true"
        className="w-full max-w-[320px] h-[520px] rounded-[42px] bg-emerald-dark/90 p-2.5 shadow-xl ring-1 ring-gold/35"
      >
        <div className="h-full w-full rounded-[32px] bg-ivory/90 p-6 flex flex-col items-center justify-center gap-4">
          <div className="h-14 w-14 rounded-full bg-gold/25 animate-pulse" />
          <div className="h-3 w-32 rounded-full bg-gold/25 animate-pulse" />
          <div className="h-5 w-44 rounded-full bg-emerald/15 animate-pulse" />
          <div className="h-2.5 w-28 rounded-full bg-gold/20 animate-pulse" />
          <div className="mt-4 h-11 w-full rounded-full bg-emerald/20 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function TemplatePreviewPage({
  params,
}: PageProps<"/preview/[slug]">) {
  return (
    <Suspense fallback={<PreviewLoadingSkeleton />}>
      <PreviewContent params={params} />
    </Suspense>
  );
}
