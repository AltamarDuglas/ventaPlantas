import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { headers } from 'next/headers';

export function databaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export async function database(path, query = {}, options = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const response = await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${path}?${new URLSearchParams(query)}`, {
    method: options.method ?? 'GET',
    headers: {
      apikey: key,
      'Content-Type': 'application/json',
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Supabase HTTP ${response.status}`);
  return response.json();
}

export async function requestIp() {
  if (!process.env.VERCEL) return 'local';
  const ip = (await headers()).get('x-vercel-forwarded-for')?.split(',')[0].trim();
  return isIP(ip ?? '') ? ip : 'unknown';
}

export async function allowRequest(scope, value) {
  const p_subject = createHmac('sha256', process.env.SUPABASE_SECRET_KEY).update(value).digest('hex');
  return database('rpc/romero_allow_request', {}, { method: 'POST', body: { p_scope: scope, p_subject } });
}
