import { ImageResponse } from "next/og";
import { getLinkByCode } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const link = getLinkByCode(code);
  if (!link) {
    return new Response("Not found", { status: 404 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "linear-gradient(135deg,#0b141a 0%,#134d37 55%,#25d366 140%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, opacity: 0.85 }}>
          Link preview
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>
            {link.title}
          </div>
          <div style={{ fontSize: 32, opacity: 0.9, lineHeight: 1.3 }}>
            {link.description}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
