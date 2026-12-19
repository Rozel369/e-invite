import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";
import { formatWeddingDateEn } from "@/lib/date/format";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const alt = "Wedding Invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function InvitationOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let coupleTitle = "Wedding Invitation";
  let dateLine = `${BRAND.name} • ${BRAND.taglineEn}`;
  let venueLine = "";

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const { data } = await supabase
      .from("invitations")
      .select("groom_en, bride_en, event_date, venue_name")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (data) {
      coupleTitle = `${data.groom_en} & ${data.bride_en}`;
      dateLine = formatWeddingDateEn(String(data.event_date));
      venueLine = String(data.venue_name ?? "");
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(145deg, #171411 0%, #241C15 55%, #1C1B1A 100%)",
          color: "#FAF5EB",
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
            border: "2px solid rgba(198,161,91,0.65)",
            borderRadius: 24,
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 20,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#E2CB9B",
            marginBottom: 22,
            display: "flex",
          }}
        >
          THE WEDDING OF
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
          {coupleTitle}
        </div>
        <div
          style={{
            width: 140,
            height: 2,
            background: "#C6A15B",
            margin: "26px 0",
            display: "flex",
          }}
        />
        <div style={{ fontSize: 30, color: "#FAF5EB", display: "flex" }}>
          {dateLine}
        </div>
        {venueLine ? (
          <div
            style={{
              marginTop: 12,
              fontSize: 22,
              color: "rgba(250,245,235,0.7)",
              display: "flex",
            }}
          >
            {venueLine}
          </div>
        ) : null}
      </div>
    ),
    { ...size }
  );
}
