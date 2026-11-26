import { getLinkByCode } from "@/lib/db";
import { originFromHeaders } from "@/lib/classify";
import { recordHit } from "@/lib/record-hit";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const link = getLinkByCode(code);
  if (!link) {
    return new Response("Link not found", { status: 404 });
  }

  const hit = await recordHit(link, request);
  if (hit.kind === "click") {
    return Response.redirect(link.destination_url, 302);
  }

  const origin = originFromHeaders(request.headers);
  const image = `${origin}/og/${link.code}`;
  const url = `${origin}/l/${link.code}`;
  const title = escapeHtml(link.title);
  const description = escapeHtml(link.description);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <link rel="icon" href="${escapeHtml(image)}" />
  </head>
  <body style="font-family:system-ui,sans-serif;background:#0b141a;color:#e9edef;padding:48px;text-align:center">
    <p>Preview generated for messaging apps.</p>
  </body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
