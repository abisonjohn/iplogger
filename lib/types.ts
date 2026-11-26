export type LinkRecord = {
  id: number;
  code: string;
  token: string;
  destination_url: string;
  title: string;
  description: string;
  created_at: string;
};

export type HitKind = "click" | "preview";

export type HitRecord = {
  id: number;
  link_id: number;
  ip: string;
  user_agent: string;
  referer: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  lat: number | null;
  lon: number | null;
  isp: string | null;
  kind: HitKind;
  source: string;
  created_at: string;
};

export type LinkStats = {
  total: number;
  clicks: number;
  previews: number;
  unique_ips: number;
};
