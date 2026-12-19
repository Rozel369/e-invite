import { ImageResponse } from "next/og";
import {
  isValidPreviewSlug,
  LEGACY_PREVIEW_REDIRECTS,
  PREVIEW_TEMPLATES,
  SAMPLE_COUPLES,
} from "@/data/preview-templates";

export const alt = "Wedding Invitation Template Preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function PreviewOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = isValidPreviewSlug(slug)
    ? slug
    : LEGACY_PREVIEW_REDIRECTS[slug] ?? "angkor-heritage";
  const tpl = PREVIEW_TEMPLATES[resolved];
  const couple =
    SAMPLE_COUPLES.find((c) => c.id === tpl.defaultCoupleId) ??
    SAMPLE_COUPLES[0];

  const isDark = tpl.theme.isDark;
  const bg = tpl.theme.pageBg;
  const fg = tpl.theme.text;
  const accent = tpl.theme.accent;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: bg,
          color: fg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          padding: 64,
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: `2px solid ${accent}`,
            borderRadius: 24,
            opacity: 0.65,
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 18,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: accent,
            marginBottom: 18,
            display: "flex",
          }}
        >
          {tpl.name} • {tpl.tier} Preview
        </div>
        <div
          style={{
            fontSize: 78,
            fontWeight: 600,
            textAlign: "center",
            lineHeight: 1.08,
            display: "flex",
          }}
        >
          {couple.groomEn} & {couple.brideEn}
        </div>
        <div
          style={{
            width: 140,
            height: 2,
            background: accent,
            margin: "26px 0",
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 28,
            color: isDark ? "rgba(250,245,235,0.88)" : "rgba(28,27,26,0.82)",
            display: "flex",
          }}
        >
          {couple.dateDisplay}
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 22,
            color: isDark ? "rgba(250,245,235,0.65)" : "rgba(28,27,26,0.6)",
            display: "flex",
          }}
        >
          {tpl.venueName}
        </div>
      </div>
    ),
    { ...size }
  );
}
