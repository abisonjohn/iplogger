"use client";

import { useEffect, useMemo, useState } from "react";
import type { HitRecord, LinkStats } from "@/lib/types";

type Payload = {
  link: {
    code: string;
    title: string;
    description: string;
    destination_url: string;
    created_at: string;
  };
  stats: LinkStats;
  hits: HitRecord[];
};

export function MonitorDashboard({
  code,
  token,
}: {
  code: string;
  token: string;
}) {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/l/${code}`);
  }, [code]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const response = await fetch(`/api/links/${code}/hits?token=${token}`);
      if (!response.ok) {
        throw new Error("Monitor link is invalid.");
      }
      const json = (await response.json()) as Payload;
      if (!cancelled) setData(json);
    }

    load().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : "Failed to load");
    });

    const source = new EventSource(
      `/api/links/${code}/stream?token=${token}`,
    );
    source.addEventListener("ready", () => setLive(true));
    source.addEventListener("hit", (event) => {
      const hit = JSON.parse((event as MessageEvent).data) as HitRecord;
      setData((current) => {
        if (!current) return current;
        const hits = [hit, ...current.hits.filter((row) => row.id !== hit.id)];
        return {
          ...current,
          hits,
          stats: {
            total: hits.length,
            clicks: hits.filter((row) => row.kind === "click").length,
            previews: hits.filter((row) => row.kind === "preview").length,
            unique_ips: new Set(hits.map((row) => row.ip)).size,
          },
        };
      });
    });
    source.onerror = () => setLive(false);

    return () => {
      cancelled = true;
      source.close();
    };
  }, [code, token]);

  const newest = data?.hits[0];
  const locationLabel = useMemo(() => {
    if (!newest) return "Waiting for the first hit";
    return [newest.city, newest.region, newest.country]
      .filter(Boolean)
      .join(", ") || newest.ip;
  }, [newest]);

  if (error) {
    return (
      <main className="mx-auto flex min-h-full max-w-3xl items-center px-6 py-16">
        <p className="text-red-300">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-full max-w-3xl items-center px-6 py-16">
        <p className="text-emerald-100/70">Connecting to live feed…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-emerald-300">
            Live monitor {live ? "· connected" : "· reconnecting"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{data.link.title}</h1>
          <p className="mt-1 text-emerald-100/70">{data.link.description}</p>
        </div>
        <a
          href="/"
          className="text-sm text-emerald-300 hover:text-white"
        >
          Create another link
        </a>
      </header>

      <section className="grid gap-3 rounded-2xl border border-white/10 bg-black/25 p-5">
        <p className="text-sm text-emerald-100/70">Shareable URL</p>
        <code className="break-all font-mono text-sm">{shareUrl}</code>
        <p className="text-sm text-emerald-100/60">
          Redirects to {data.link.destination_url}
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Clicks" value={data.stats.clicks ?? 0} />
        <Stat label="Previews" value={data.stats.previews ?? 0} />
        <Stat label="Unique IPs" value={data.stats.unique_ips ?? 0} />
        <Stat label="Latest location" value={locationLabel} small />
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/10">
        <div className="border-b border-white/10 bg-black/30 px-5 py-3 text-sm text-emerald-100/70">
          Real-time hits
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-black/20 text-emerald-100/50">
              <tr>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Kind</th>
                <th className="px-4 py-3 font-medium">IP</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">ISP</th>
              </tr>
            </thead>
            <tbody>
              {data.hits.length === 0 ? (
                <tr>
                  <td
                    className="px-4 py-8 text-emerald-100/50"
                    colSpan={6}
                  >
                    Paste the shareable URL in WhatsApp to capture a preview,
                    then tap it to log a click.
                  </td>
                </tr>
              ) : (
                data.hits.map((hit) => (
                  <tr
                    key={hit.id}
                    className="border-t border-white/5 odd:bg-white/[0.02]"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">
                      {formatTime(hit.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <KindBadge kind={hit.kind} />
                    </td>
                    <td className="px-4 py-3 font-mono">{hit.ip}</td>
                    <td className="px-4 py-3">
                      {[hit.city, hit.region, hit.country]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3 capitalize">{hit.source}</td>
                    <td className="px-4 py-3">{hit.isp || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
  small,
}: {
  label: string;
  value: string | number;
  small?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
      <p className="text-sm text-emerald-100/60">{label}</p>
      <p className={`mt-2 font-semibold ${small ? "text-lg" : "text-3xl"}`}>
        {value}
      </p>
    </div>
  );
}

function KindBadge({ kind }: { kind: HitRecord["kind"] }) {
  const click = kind === "click";
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        click
          ? "bg-emerald-400/20 text-emerald-200"
          : "bg-sky-400/20 text-sky-200"
      }`}
    >
      {click ? "click" : "preview"}
    </span>
  );
}

function formatTime(value: string) {
  const date = new Date(value.endsWith("Z") ? value : `${value}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
