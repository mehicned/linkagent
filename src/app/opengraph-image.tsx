import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "Linkagent: open source AI internal linking software";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#09090b",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 20, height: 20, borderRadius: 999, background: "#84cc16", display: "flex" }} />
          <span style={{ color: "#f2f2f3", fontSize: 30, fontWeight: 700 }}>Linkagent</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ color: "#f2f2f3", fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>
            Internal linking
          </span>
          <span style={{ color: "#84cc16", fontSize: 72, fontWeight: 700, lineHeight: 1.1 }}>
            on autopilot.
          </span>
          <span style={{ color: "#9a9aa3", fontSize: 30, marginTop: 26, maxWidth: 900 }}>
            Crawls your site, finds the internal links you are missing, and ships them with one tiny script.
          </span>
        </div>

        <span style={{ color: "#61616b", fontSize: 24 }}>Open source · AGPL · Self hosted · linkagent.app</span>
      </div>
    ),
    size,
  );
}
