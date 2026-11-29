import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { sellerCookieOptions } from '../../lib/seller-auth';
import { supabasePublishableKey, supabaseUrl } from '../../lib/supabase-config';

export async function GET(request) {
  const code = new URL(request.url).searchParams.get('code');
  const siteUrl = 'https://venta-plantas.vercel.app';
  if (!code || !supabaseUrl() || !supabasePublishableKey()) {
    return NextResponse.redirect(new URL('/gestion/recuperar?error=expired', siteUrl));
  }

  const updates = [];
  const client = createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookieOptions: sellerCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => updates.push(...cookies),
    },
  });
  const { error } = await client.auth.exchangeCodeForSession(code);
  const destination = error ? '/gestion/recuperar?error=expired' : '/gestion/restablecer';
  const response = NextResponse.redirect(new URL(destination, siteUrl));
  for (const { name, value, options } of updates) response.cookies.set(name, value, options);
  return response;
}
