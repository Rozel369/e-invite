import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  isValidPreviewSlug,
  PREVIEW_SLUGS,
  PREVIEW_TEMPLATES,
} from "@/data/preview-templates";
import { TemplatePreviewShell } from "@/components/preview/TemplatePreviewShell";

export function generateStaticParams() {
  return PREVIEW_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidPreviewSlug(slug)) {
    return {
      title: "Template Not Found | E-Invite",
    };
  }

  const template = PREVIEW_TEMPLATES[slug];
  return {
    title: `${template.name} (${template.khmerName}) — Live Preview | E-Invite`,
    description: template.tagline,
  };
}

async function PreviewContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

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
