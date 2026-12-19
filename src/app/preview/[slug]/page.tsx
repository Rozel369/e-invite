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

export default function TemplatePreviewPage({
  params,
}: PageProps<"/preview/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex items-center justify-center text-sm text-muted">
          Loading interactive preview...
        </div>
      }
    >
      <PreviewContent params={params} />
    </Suspense>
  );
}
