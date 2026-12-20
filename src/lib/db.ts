import { neon } from '@neondatabase/serverless';

let schemaInitialized = false;

export function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || import.meta.env.DATABASE_URL;
}

export function isDbConfigured(): boolean {
  const url = getDatabaseUrl();
  return Boolean(url && url.startsWith('postgres'));
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error('DATABASE_URL belum diatur di environment variable.');
  }
  return neon(url);
}

export async function ensureSchema(): Promise<void> {
  if (schemaInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS guests (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      group_label TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS rsvps (
      id SERIAL PRIMARY KEY,
      guest_slug TEXT REFERENCES guests(slug) ON DELETE SET NULL,
      guest_name TEXT NOT NULL,
      attendance TEXT NOT NULL CHECK (attendance IN ('hadir', 'tidak', 'ragu')),
      guest_count SMALLINT NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 0 AND 10),
      message TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON rsvps (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_rsvps_guest_slug ON rsvps (guest_slug)`;
  schemaInitialized = true;
}

export function slugifyGuest(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || 'tamu';
}
