import { getLinkByCodeAndToken } from "@/lib/db";
import { subscribeHits } from "@/lib/events";

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  const { code } = await context.params;
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const link = getLinkByCodeAndToken(code, token);
  if (!link) {
    return new Response("Not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  let unsubscribe = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      send("ready", { ok: true });
      unsubscribe = subscribeHits(code, (hit) => send("hit", hit));

      const ping = setInterval(() => send("ping", { t: Date.now() }), 15000);
      request.signal.addEventListener("abort", () => {
        clearInterval(ping);
        unsubscribe();
        controller.close();
      });
    },
    cancel() {
      unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
