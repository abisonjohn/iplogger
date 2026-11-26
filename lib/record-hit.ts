import { classifyUserAgent, clientIp } from "./classify";
import { insertHit } from "./db";
import { publishHit } from "./events";
import { lookupGeo } from "./geo";
import type { HitKind, HitRecord } from "./types";

export async function recordHit(
  link: { id: number; code: string },
  request: Request,
  kindOverride?: HitKind,
): Promise<HitRecord> {
  const headers = request.headers;
  const userAgent = headers.get("user-agent") || "";
  const classified = classifyUserAgent(userAgent);
  const ip = clientIp(headers);
  const geo = await lookupGeo(ip);
  const hit = insertHit({
    link_id: link.id,
    ip,
    user_agent: userAgent,
    referer: headers.get("referer"),
    country: geo.country,
    region: geo.region,
    city: geo.city,
    lat: geo.lat,
    lon: geo.lon,
    isp: geo.isp,
    kind: kindOverride ?? classified.kind,
    source: classified.source,
  });
  publishHit(link.code, hit);
  return hit;
}
