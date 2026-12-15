import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

const markSvg = readFileSync(path.join(process.cwd(), "public", "icons", "monorise", "monorise.svg"));
const markDataUri = `data:image/svg+xml;base64,${markSvg.toString("base64")}`;

/** Obraz do udostępniania linku. Teksty bez polskich znaków, bo domyślna czcionka obrazu ich nie ma. */
export function renderOgImage(eyebrow: string, tagline: string) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 88px",
        backgroundColor: "#07080f",
        backgroundImage:
          "radial-gradient(circle at 15% 25%, rgba(99,102,241,0.35), transparent 45%), radial-gradient(circle at 85% 20%, rgba(192,38,211,0.25), transparent 45%), radial-gradient(circle at 50% 110%, rgba(245,158,11,0.28), transparent 50%)",
        color: "#f1f5f9",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- obraz generowany przez next/og */}
      <img src={markDataUri} width={136} height={136} alt="" />
      <div style={{ display: "flex", marginTop: 44, fontSize: 26, letterSpacing: 7, color: "#c4b5fd" }}>
        {eyebrow.toUpperCase()}
      </div>
      <div style={{ display: "flex", marginTop: 14, fontSize: 104, fontWeight: 800, letterSpacing: -3 }}>Monorise</div>
      <div
        style={{
          display: "flex",
          marginTop: 18,
          width: 220,
          height: 6,
          borderRadius: 3,
          backgroundImage: "linear-gradient(90deg, #6366f1, #c084fc 55%, #fbbf24)",
        }}
      />
      <div style={{ display: "flex", marginTop: 28, fontSize: 40, color: "#cbd5e1" }}>{tagline}</div>
    </div>,
    ogSize,
  );
}
