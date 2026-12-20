import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../lib/auth';
import { ensureSchema, getSql, isDbConfigured, slugifyGuest } from '../../../lib/db';

function unauthorized() {
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const GET: APIRoute = async ({ cookies }) => {
  if (!isAdminAuthenticated(cookies)) return unauthorized();
  if (!isDbConfigured()) {
    return new Response(
      JSON.stringify({ dbConfigured: false, guests: [], rsvps: [] }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();

    const guests = await sql`
      SELECT
        g.id,
        g.slug,
        g.name,
        g.group_label,
        g.created_at,
        latest.attendance AS rsvp_attendance,
        latest.guest_count AS rsvp_guest_count,
        latest.message AS rsvp_message,
        latest.created_at AS rsvp_at
      FROM guests g
      LEFT JOIN LATERAL (
        SELECT attendance, guest_count, message, created_at
        FROM rsvps r
        WHERE r.guest_slug = g.slug
        ORDER BY r.created_at DESC
        LIMIT 1
      ) latest ON TRUE
      ORDER BY g.created_at DESC
    `;

    const rsvps = await sql`
      SELECT id, guest_slug, guest_name, attendance, guest_count, message, created_at
      FROM rsvps
      ORDER BY created_at DESC
      LIMIT 300
    `;

    return new Response(JSON.stringify({ dbConfigured: true, guests, rsvps }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('GET /api/admin/guests failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal memuat data admin.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAdminAuthenticated(cookies)) return unauthorized();
  if (!isDbConfigured()) {
    return new Response(JSON.stringify({ error: 'DATABASE_URL belum diatur.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return new Response(JSON.stringify({ error: 'Payload tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Accepts either single `name` or multiline `names`
  const groupLabel = typeof body.group_label === 'string' ? body.group_label.trim().slice(0, 60) : '';
  const rawNames =
    typeof body.names === 'string'
      ? body.names.split(/\r?\n/)
      : typeof body.name === 'string'
        ? [body.name]
        : [];

  const cleanNames = rawNames
    .map((n) => n.trim())
    .filter((n) => n.length > 0 && n.length <= 80);

  if (cleanNames.length === 0) {
    return new Response(JSON.stringify({ error: 'Minimal satu nama tamu wajib diisi.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const created = [];

    for (const name of cleanNames) {
      const baseSlug = slugifyGuest(name);
      let slug = baseSlug;
      let suffix = 2;
      while (true) {
        const existing = await sql`SELECT 1 FROM guests WHERE slug = ${slug} LIMIT 1`;
        if (existing.length === 0) break;
        slug = `${baseSlug}-${suffix++}`;
      }
      const [row] = await sql`
        INSERT INTO guests (slug, name, group_label)
        VALUES (${slug}, ${name}, ${groupLabel})
        RETURNING id, slug, name, group_label, created_at
      `;
      created.push(row);
    }

    return new Response(JSON.stringify({ ok: true, created }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('POST /api/admin/guests failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal menambahkan tamu.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ request, cookies }) => {
  if (!isAdminAuthenticated(cookies)) return unauthorized();
  if (!isDbConfigured()) {
    return new Response(JSON.stringify({ error: 'DATABASE_URL belum diatur.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const url = new URL(request.url);
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return new Response(JSON.stringify({ error: 'ID tamu tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    await sql`DELETE FROM guests WHERE id = ${id}`;
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('DELETE /api/admin/guests failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal menghapus tamu.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
