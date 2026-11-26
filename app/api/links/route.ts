import { NextResponse } from "next/server";
import { originFromHeaders } from "@/lib/classify";
import { createLink } from "@/lib/db";

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    destination_url?: string;
    title?: string;
    description?: string;
  } | null;

  const destination = body?.destination_url?.trim() ?? "";
  if (!isHttpUrl(destination)) {
    return NextResponse.json(
      { error: "Enter a valid http(s) destination URL." },
      { status: 400 },
    );
  }

  const link = createLink({
    destination_url: destination,
    title: (body?.title?.trim() || "Shared link").slice(0, 80),
    description: (
      body?.description?.trim() || "Tap to open the shared content."
    ).slice(0, 180),
  });

  const origin = originFromHeaders(request.headers);
  return NextResponse.json({
    code: link.code,
    shareUrl: `${origin}/l/${link.code}`,
    monitorUrl: `${origin}/t/${link.code}/${link.token}`,
    title: link.title,
    description: link.description,
    destination_url: link.destination_url,
  });
}
