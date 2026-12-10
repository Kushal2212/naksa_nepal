import { ImageResponse } from "next/og";
import country from "@/public/geo/country.json";

const CREAM = "#f7f2ea";
const NAVY = "#1c2b5a";
const ORANGE = "#ff7a1a";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawScore = Number(searchParams.get("score"));
  const rawTotal = Number(searchParams.get("total"));
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(9999, Math.round(rawScore))) : 0;
  const total = Number.isFinite(rawTotal) ? Math.max(1, Math.min(9999, Math.round(rawTotal))) : 10;
  const mode = (searchParams.get("mode") ?? "districts").replace(/[^a-z0-9-]/gi, "").slice(0, 24) || "districts";
  const daily = searchParams.get("daily") === "1";

  const bounds = country.bounds as [[number, number], [number, number]];
  const pad = 22;
  const viewBox = `${bounds[0][0] - pad} ${bounds[0][1] - pad} ${
    bounds[1][0] - bounds[0][0] + pad * 2
  } ${bounds[1][1] - bounds[0][1] + pad * 2}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: CREAM,
          color: NAVY,
          padding: 64,
          gap: 36,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30 }}>
              <div style={{ width: 28, height: 28, background: ORANGE, borderRadius: 4, display: "flex" }} />
              <span style={{ fontWeight: 700 }}>नक्सा · Naksa</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                marginTop: 54,
                fontSize: 108,
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: -2,
              }}
            >
              {score}
              <span style={{ color: "#5b6789", fontSize: 52, fontWeight: 600 }}> / {total}</span>
            </div>
            <div style={{ marginTop: 18, width: 96, height: 8, background: ORANGE, borderRadius: 99, display: "flex" }} />
            <div style={{ marginTop: 22, fontSize: 30, color: "#2b3d73" }}>
              {daily ? "Daily ten" : `${mode[0].toUpperCase()}${mode.slice(1)}`}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 22, color: "#5b6789" }}>
            <span>Nepal, from memory.</span>
            <span>Boundaries OCHA / Survey Department of Nepal.</span>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `1px solid rgba(28,43,90,0.22)`,
            background: "#fffdf7",
            borderRadius: 10,
            padding: 24,
          }}
        >
          <svg width="100%" height="100%" viewBox={viewBox} xmlns="http://www.w3.org/2000/svg">
            <path
              d={country.path}
              fill="#fffdf7"
              stroke={NAVY}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    }
  );
}
