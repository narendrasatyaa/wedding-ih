import type { APIRoute } from 'astro';
import {
  clearAdminCookie,
  isAdminConfigured,
  setAdminCookie,
  verifyAdminPassword,
} from '../../../lib/auth';

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!isAdminConfigured()) {
    return new Response(
      JSON.stringify({ error: 'ADMIN_PASSWORD belum diatur di environment variable.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let password = '';
  try {
    const body = (await request.json()) as Record<string, unknown>;
    password = typeof body.password === 'string' ? body.password : '';
  } catch {
    return new Response(JSON.stringify({ error: 'Payload tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!verifyAdminPassword(password)) {
    return new Response(JSON.stringify({ error: 'Password salah.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  setAdminCookie(cookies);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
};

export const DELETE: APIRoute = async ({ cookies }) => {
  clearAdminCookie(cookies);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
};
