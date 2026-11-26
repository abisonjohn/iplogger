"use client";

import { useState } from "react";

type CreatedLink = {
  shareUrl: string;
  monitorUrl: string;
  title: string;
  destination_url: string;
};

export function CreateLinkForm() {
  const [destination, setDestination] = useState("https://example.com");
  const [title, setTitle] = useState("Product update");
  const [description, setDescription] = useState(
    "Tap to open the latest details.",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedLink | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination_url: destination,
          title,
          description,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not create link");
      }
      setCreated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create link");
    } finally {
      setBusy(false);
    }
  }

  async function copy(value: string, label: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={onSubmit} className="grid gap-4">
        <label className="grid gap-2 text-sm">
          <span className="text-emerald-100/70">Destination URL</span>
          <input
            required
            type="url"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base"
            placeholder="https://yoursite.com/page"
          />
        </label>
        <label className="grid gap-2 text-sm">
          <span className="text-emerald-100/70">WhatsApp preview title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base"
          />
        </label>
        <label className="grid gap-2 text-sm">
          <span className="text-emerald-100/70">Preview description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={180}
            rows={3}
            className="rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base"
          />
        </label>
        {error ? (
          <p className="text-sm text-red-300">{error}</p>
        ) : null}
        <button
          disabled={busy}
          className="rounded-xl bg-[#25d366] px-5 py-3 font-semibold text-black transition hover:bg-[#6aff9c] disabled:opacity-60"
        >
          {busy ? "Creating…" : "Generate tracking URL"}
        </button>
      </form>

      {created ? (
        <div className="grid gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-950/40 p-5">
          <p className="text-sm text-emerald-100/70">
            Share this URL in WhatsApp. Keep the monitor URL private.
          </p>
          <UrlRow
            label="Shareable URL"
            value={created.shareUrl}
            copied={copied === "share"}
            onCopy={() => copy(created.shareUrl, "share")}
          />
          <UrlRow
            label="Live monitor"
            value={created.monitorUrl}
            copied={copied === "monitor"}
            onCopy={() => copy(created.monitorUrl, "monitor")}
            href={created.monitorUrl}
          />
        </div>
      ) : null}
    </div>
  );
}

function UrlRow({
  label,
  value,
  copied,
  onCopy,
  href,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
  href?: string;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <button
          type="button"
          onClick={onCopy}
          className="text-emerald-300 hover:text-white"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {href ? (
        <a
          href={href}
          className="break-all rounded-xl bg-black/40 px-4 py-3 font-mono text-sm text-emerald-200 hover:text-white"
        >
          {value}
        </a>
      ) : (
        <code className="break-all rounded-xl bg-black/40 px-4 py-3 font-mono text-sm">
          {value}
        </code>
      )}
    </div>
  );
}
