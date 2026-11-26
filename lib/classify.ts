export type RequestClass = {
  kind: "click" | "preview";
  source: string;
};

const PREVIEW_BOTS: Array<[RegExp, string]> = [
  [/facebookexternalhit|facebot/i, "facebook"],
  [/twitterbot/i, "twitter"],
  [/telegrambot/i, "telegram"],
  [/slackbot/i, "slack"],
  [/discordbot/i, "discord"],
  [/linkedinbot/i, "linkedin"],
  [/googlebot|bingbot|yandex|baiduspider/i, "search"],
];

export function classifyUserAgent(userAgent: string): RequestClass {
  const ua = userAgent || "";

  for (const [pattern, source] of PREVIEW_BOTS) {
    if (pattern.test(ua)) {
      return { kind: "preview", source };
    }
  }

  if (/whatsapp/i.test(ua)) {
    if (/mozilla/i.test(ua)) {
      return { kind: "click", source: "whatsapp" };
    }
    return { kind: "preview", source: "whatsapp" };
  }

  return { kind: "click", source: "browser" };
}

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  return (
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-client-ip") ||
    "unknown"
  );
}

export function originFromHeaders(headers: Headers): string {
  const host = headers.get("x-forwarded-host") || headers.get("host");
  const proto =
    headers.get("x-forwarded-proto") ||
    (host?.startsWith("localhost") ? "http" : "https");
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export function isPrivateIp(ip: string): boolean {
  return (
    ip === "unknown" ||
    ip === "::1" ||
    ip.startsWith("127.") ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip) ||
    ip.startsWith("::ffff:127.")
  );
}
