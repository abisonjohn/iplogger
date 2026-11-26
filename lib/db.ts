import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import type { HitKind, HitRecord, LinkRecord, LinkStats } from "./types";

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = process.env.DATA_DIR || join(process.cwd(), "data");
  mkdirSync(dataDir, { recursive: true });

  const db = new DatabaseSync(join(dataDir, "iplogger.db"));

  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      token TEXT NOT NULL UNIQUE,
      destination_url TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS hits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      link_id INTEGER NOT NULL REFERENCES links(id),
      ip TEXT NOT NULL,
      user_agent TEXT NOT NULL,
      referer TEXT,
      country TEXT,
      region TEXT,
      city TEXT,
      lat REAL,
      lon REAL,
      isp TEXT,
      kind TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS hits_link_id_idx ON hits(link_id, created_at DESC);
  `);

  dbInstance = db;
  return db;
}

function token(size: number): string {
  return randomBytes(size).toString("base64url").slice(0, size);
}

export function createLink(input: {
  destination_url: string;
  title: string;
  description: string;
}): LinkRecord {
  const code = token(8);
  const secret = token(22);
  getDb()
    .prepare(
      `INSERT INTO links (code, token, destination_url, title, description)
     VALUES (?, ?, ?, ?, ?)`,
    )
    .run(code, secret, input.destination_url, input.title, input.description);

  const row = getLinkByCode(code);
  if (!row) throw new Error("Failed to create link");
  return row;
}

export function getLinkByCode(code: string): LinkRecord | undefined {
  return getDb()
    .prepare("SELECT * FROM links WHERE code = ?")
    .get(code) as LinkRecord | undefined;
}

export function getLinkByCodeAndToken(
  code: string,
  tokenValue: string,
): LinkRecord | undefined {
  return getDb()
    .prepare("SELECT * FROM links WHERE code = ? AND token = ?")
    .get(code, tokenValue) as LinkRecord | undefined;
}

export function insertHit(input: {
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
}): HitRecord {
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO hits (
        link_id, ip, user_agent, referer, country, region, city, lat, lon, isp, kind, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.link_id,
      input.ip,
      input.user_agent,
      input.referer,
      input.country,
      input.region,
      input.city,
      input.lat,
      input.lon,
      input.isp,
      input.kind,
      input.source,
    );

  return db
    .prepare("SELECT * FROM hits WHERE id = ?")
    .get(Number(result.lastInsertRowid)) as HitRecord;
}

export function listHits(linkId: number, limit = 200): HitRecord[] {
  return getDb()
    .prepare(
      `SELECT * FROM hits WHERE link_id = ? ORDER BY id DESC LIMIT ?`,
    )
    .all(linkId, limit) as HitRecord[];
}

export function getStats(linkId: number): LinkStats {
  return getDb()
    .prepare(
      `SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN kind = 'click' THEN 1 ELSE 0 END), 0) AS clicks,
        COALESCE(SUM(CASE WHEN kind = 'preview' THEN 1 ELSE 0 END), 0) AS previews,
        COUNT(DISTINCT ip) AS unique_ips
      FROM hits WHERE link_id = ?`,
    )
    .get(linkId) as LinkStats;
}
