import { ImageResponse } from "next/og";

export const alt = "E-Invite Cambodia — Luxury Digital Wedding Invitations";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
            border: "2px solid rgba(198,161,91,0.5)",
            borderRadius: 24,
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 84,
            height: 84,
            borderRadius: 999,
            border: "2px solid #C6A15B",
            background: "rgba(198,161,91,0.12)",
            marginBottom: 28,
          }}
        >
          <svg width="42" height="42" viewBox="0 0 64 64">
            <path
              d="M32 8 L40 24 L56 32 L40 40 L32 56 L24 40 L8 32 L24 24 Z"
              fill="#E2CB9B"
            />
          </svg>
        </div>
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#E2CB9B",
            marginBottom: 18,
            display: "flex",
          }}
        >
          E-INVITE CAMBODIA
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 600,
            textAlign: "center",
            lineHeight: 1.12,
            maxWidth: 920,
            display: "flex",
          }}
        >
          Luxury Digital Wedding Invitations
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 26,
            color: "rgba(250,245,235,0.8)",
            display: "flex",
          }}
        >
          Bilingual Khmer & English • RSVP • Google Maps • KHQR (Premium+)
        </div>
      </div>
    ),
    { ...size }
  );
}
