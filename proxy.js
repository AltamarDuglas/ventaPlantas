import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { supabasePublishableKey, supabaseUrl } from './app/lib/supabase-config';

export async function proxy(request) {
  let response = NextResponse.next({ request });
  if (!supabaseUrl() || !supabasePublishableKey() || !process.env.ROMERO_SELLER_IDS) return response;

  const client = createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookieOptions: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(updates) {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
      },
    },
  });
  await client.auth.getClaims();
  return response;
}

export const config = { matcher: '/gestion/:path*' };
