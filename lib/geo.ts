import { isPrivateIp } from "./classify";

export type GeoResult = {
  country: string | null;
  region: string | null;
  city: string | null;
  lat: number | null;
  lon: number | null;
  isp: string | null;
};

const cache = new Map<string, GeoResult>();

const EMPTY: GeoResult = {
  country: null,
  region: null,
  city: null,
  lat: null,
  lon: null,
  isp: null,
};

export async function lookupGeo(ip: string): Promise<GeoResult> {
  if (!ip || isPrivateIp(ip)) {
    return { ...EMPTY, isp: isPrivateIp(ip) ? "local" : null };
  }

  const cached = cache.get(ip);
  if (cached) return cached;

  try {
    const response = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,lat,lon,isp`,
      { cache: "no-store" },
    );
    const data = (await response.json()) as {
      status?: string;
      country?: string;
      regionName?: string;
      city?: string;
      lat?: number;
      lon?: number;
      isp?: string;
    };

    const result: GeoResult =
      data.status === "success"
        ? {
            country: data.country ?? null,
            region: data.regionName ?? null,
            city: data.city ?? null,
            lat: data.lat ?? null,
            lon: data.lon ?? null,
            isp: data.isp ?? null,
          }
        : EMPTY;

    cache.set(ip, result);
    return result;
  } catch {
    return EMPTY;
  }
}
