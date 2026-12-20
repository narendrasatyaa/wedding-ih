-- Schema Neon PostgreSQL untuk Undangan Pernikahan Istiwa & Hanggar
-- Jalankan di Neon SQL Editor (juga otomatis dibuat saat pertama kali API diakses).

CREATE TABLE IF NOT EXISTS guests (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  group_label TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rsvps (
  id SERIAL PRIMARY KEY,
  guest_slug TEXT REFERENCES guests(slug) ON DELETE SET NULL,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('hadir', 'tidak', 'ragu')),
  guest_count SMALLINT NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 0 AND 10),
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON rsvps (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rsvps_guest_slug ON rsvps (guest_slug);
