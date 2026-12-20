import type { APIRoute } from 'astro';
import { ensureSchema, getSql, isDbConfigured } from '../../lib/db';

const ALLOWED_ATTENDANCE = new Set(['hadir', 'tidak', 'ragu']);

// Lightweight per-IP rate limit (best-effort in serverless instances)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

export const GET: APIRoute = async () => {
  if (!isDbConfigured()) {
    return new Response(
      JSON.stringify({
        dbConfigured: false,
        items: [],
        summary: { total: 0, hadir: 0, tidak: 0, ragu: 0, totalGuests: 0 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const items = await sql`
      SELECT id, guest_name, attendance, guest_count, message, created_at
      FROM rsvps
      ORDER BY created_at DESC
      LIMIT 100
    `;
    const [stats] = await sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE attendance = 'hadir')::int AS hadir,
        COUNT(*) FILTER (WHERE attendance = 'tidak')::int AS tidak,
        COUNT(*) FILTER (WHERE attendance = 'ragu')::int AS ragu,
        COALESCE(SUM(guest_count) FILTER (WHERE attendance = 'hadir'), 0)::int AS total_guests
      FROM rsvps
    `;

    return new Response(
      JSON.stringify({
        dbConfigured: true,
        items,
        summary: {
          total: stats?.total ?? 0,
          hadir: stats?.hadir ?? 0,
          tidak: stats?.tidak ?? 0,
          ragu: stats?.ragu ?? 0,
          totalGuests: stats?.total_guests ?? 0,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('GET /api/rsvp failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal memuat data ucapan.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!isDbConfigured()) {
    return new Response(
      JSON.stringify({ error: 'Database Neon (DATABASE_URL) belum dikonfigurasi.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    clientAddress ||
    'unknown';
  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: 'Terlalu banyak kiriman. Coba lagi sebentar.' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: 'Format payload tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Honeypot field for bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const guestName = typeof body.guest_name === 'string' ? body.guest_name.trim() : '';
  const attendance = typeof body.attendance === 'string' ? body.attendance.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const rawSlug = typeof body.guest_slug === 'string' ? body.guest_slug.trim() : '';
  const parsedCount = Number(body.guest_count ?? 1);
  const guestCount =
    attendance === 'tidak'
      ? 0
      : Number.isInteger(parsedCount) && parsedCount >= 1 && parsedCount <= 10
        ? parsedCount
        : 1;

  if (guestName.length < 1 || guestName.length > 80) {
    return new Response(JSON.stringify({ error: 'Nama wajib diisi (maks 80 karakter).' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!ALLOWED_ATTENDANCE.has(attendance)) {
    return new Response(JSON.stringify({ error: 'Status kehadiran tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (message.length > 500) {
    return new Response(JSON.stringify({ error: 'Ucapan maksimal 500 karakter.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await ensureSchema();
    const sql = getSql();

    let verifiedSlug: string | null = null;
    if (rawSlug) {
      const matched = await sql`SELECT slug FROM guests WHERE slug = ${rawSlug} LIMIT 1`;
      if (matched.length > 0) {
        verifiedSlug = rawSlug;
      }
    }

    if (verifiedSlug) {
      const existing = await sql`
        SELECT id
        FROM rsvps
        WHERE guest_slug = ${verifiedSlug}
        ORDER BY created_at DESC
        LIMIT 1
      `;
      if (existing.length > 0) {
        const [updated] = await sql`
          UPDATE rsvps
          SET guest_name = ${guestName},
              attendance = ${attendance},
              guest_count = ${guestCount},
              message = ${message},
              created_at = NOW()
          WHERE id = ${existing[0].id}
          RETURNING id, guest_slug, guest_name, attendance, guest_count, message, created_at
        `;
        return new Response(JSON.stringify({ ok: true, updated: true, item: updated }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const [inserted] = await sql`
      INSERT INTO rsvps (guest_slug, guest_name, attendance, guest_count, message)
      VALUES (${verifiedSlug}, ${guestName}, ${attendance}, ${guestCount}, ${message})
      RETURNING id, guest_slug, guest_name, attendance, guest_count, message, created_at
    `;

    return new Response(JSON.stringify({ ok: true, updated: false, item: inserted }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('POST /api/rsvp failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal menyimpan RSVP.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
