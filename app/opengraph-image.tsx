import { ImageResponse } from "next/og";

// 图片尺寸：1200×630 是业界通用的 OG 图规格
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "JSTNEX — Global Supply Network Intelligence";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#e2effb",
          padding: "80px",
        }}
      >
        {/* 左上：品牌名。宽字距是 JSTNEX 的视觉特征，这里必须保留 */}
        <div
          style={{
            display: "flex",
            alignItems: "center", gap: 16, fontSize: 42,
            fontWeight: 700,
            letterSpacing: "0.25em",
            color: "#162f55",
          }}
        >
          <svg width="74" height="74" viewBox="0 0 48 48">
      <path fill="#162f55" d="M3 22 13 28V31L21 35.5 30 30V15L40 9V34L21 46 3 36Z"/>
      <path fill="#3271c0" d="M21 35.5 30 30V15L40 9V34L21 46Z"/>
      <g>
        <path fill="#ff904a" d="M3 10 17 2 30 9 16 17Z"/>
        <path fill="#e8551d" d="M3 10 16 17V28L3 20Z"/>
        <path fill="#b83d14" d="M16 17 30 9V20L16 28Z"/>
      </g>
    </svg>
          JSTNEX
        </div>

        {/* 中间：定位 + Slogan */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              width: 120,
              height: 4,
              backgroundColor: "#ed6225",
              marginBottom: 32,
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 60,
              fontWeight: 600,
              lineHeight: 1.1,
              color: "#162f55",
              maxWidth: 860,
            }}
          >
            Global Supply Network Intelligence
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 34,
              color: "#354961",
              marginTop: 20,
            }}
          >
            Mapping How The World Moves.
          </div>
        </div>

        {/* 底部：一行小字说明这是独立学生项目 */}
        <div
          style={{
            display: "flex",
            fontSize: 24,
            color: "#354961",
            letterSpacing: "0.08em",
          }}
        >
          INDEPENDENT STUDENT PROJECT
        </div>
      </div>
    ),
    size,
  );
}
