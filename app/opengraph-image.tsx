import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Kontrakan Production: Karya digital, dengan amanah.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  // ImageResponse cannot read the woff2 files from next/font, so the fonts are loaded from disk.
  const geistBlack = readFileSync(join(process.cwd(), "assets/fonts/Geist-Black.ttf"));
  const geistMonoBold = readFileSync(join(process.cwd(), "assets/fonts/GeistMono-Bold.ttf"));
  const logo = readFileSync(join(process.cwd(), "public/icon-long.jpg"), "base64");

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: "44px 56px 56px 44px", background: "#f2f2ef" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "44px 52px",
            border: "4px solid #000",
            background: "#fff",
            boxShadow: "12px 12px 0 0 #000",
            color: "#000",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image does not work in ImageResponse */}
            <img src={`data:image/jpeg;base64,${logo}`} alt="" width={328} height={84} />
            <div style={{ display: "flex", padding: "12px 20px", border: "4px solid #000", background: "#b8f28b", fontFamily: "Geist Mono", fontSize: 26 }}>
              konpro.web.id
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Geist", fontSize: 108, lineHeight: 1, letterSpacing: "-0.03em" }}>
            <div style={{ display: "flex" }}>Karya digital,</div>
            <div style={{ display: "flex" }}>dengan amanah.</div>
          </div>
          <div style={{ display: "flex", paddingTop: 26, borderTop: "4px solid #000", fontFamily: "Geist Mono", fontSize: 28 }}>
            Website & SEO / Desain / Konten / Foto & Video
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geistBlack, style: "normal", weight: 900 },
        { name: "Geist Mono", data: geistMonoBold, style: "normal", weight: 700 },
      ],
    },
  );
}
