import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../lib/auth';
import { ensureSchema, getSql, isDbConfigured } from '../../../lib/db';

export const DELETE: APIRoute = async ({ request, cookies }) => {
  if (!isAdminAuthenticated(cookies)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isDbConfigured()) {
    return new Response(JSON.stringify({ error: 'DATABASE_URL belum diatur.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const url = new URL(request.url);
  const id = Number(url.searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return new Response(JSON.stringify({ error: 'ID RSVP tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    await sql`DELETE FROM rsvps WHERE id = ${id}`;
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('DELETE /api/admin/rsvp failed:', err);
    return new Response(JSON.stringify({ error: 'Gagal menghapus RSVP.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
