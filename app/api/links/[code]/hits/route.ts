import { NextResponse } from "next/server";
import { getLinkByCodeAndToken, getStats, listHits } from "@/lib/db";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const link = getLinkByCodeAndToken(code, token);
  if (!link) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    link: {
      code: link.code,
      title: link.title,
      description: link.description,
      destination_url: link.destination_url,
      created_at: link.created_at,
    },
    stats: getStats(link.id),
    hits: listHits(link.id),
  });
}
