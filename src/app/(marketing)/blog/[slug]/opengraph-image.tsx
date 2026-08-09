import { ImageResponse } from "next/og";
import { CATEGORIES, getPost } from "@/lib/content";

export const runtime = "nodejs";
export const alt = "Linkagent blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  const title = post?.meta.title ?? "Linkagent blog";
  const category = post ? CATEGORIES[post.meta.category].label : "Blog";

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
          <span
            style={{
              color: "#9a9aa3",
              fontSize: 20,
              border: "1px solid #2c2c33",
              borderRadius: 999,
              padding: "6px 18px",
              marginLeft: 12,
            }}
          >
            {category}
          </span>
        </div>

        <span
          style={{
            color: "#f2f2f3",
            fontSize: title.length > 55 ? 54 : 64,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            maxWidth: 1020,
          }}
        >
          {title}
        </span>

        <span style={{ color: "#61616b", fontSize: 24 }}>
          linkagent.app · open source internal linking on autopilot
        </span>
      </div>
    ),
    size,
  );
}
