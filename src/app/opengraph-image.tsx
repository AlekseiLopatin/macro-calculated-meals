import { ImageResponse } from "next/og";

export const alt = "MacroKin — Precision Nutrition, Delivered";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#141210",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: "50%",
            border: "14px solid #d4a44b",
            marginBottom: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{ width: 70, height: 70, borderRadius: "50%", backgroundColor: "#2c2620" }}
          />
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, color: "#e8dcc8", letterSpacing: -2 }}>
          MacroKin
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            color: "#d4a44b",
            marginTop: 16,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          Precision Nutrition, Delivered
        </div>
      </div>
    ),
    { ...size }
  );
}
