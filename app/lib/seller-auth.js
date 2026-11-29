import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { databaseConfigured } from './store';
import { supabasePublishableKey, supabaseUrl } from './supabase-config';

export const sellerCookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' };

export function authConfigured() {
  return Boolean(databaseConfigured() && supabasePublishableKey() && process.env.ROMERO_SELLER_IDS);
}

export function isSeller(user) {
  const ids = (process.env.ROMERO_SELLER_IDS ?? '').split(',').map(id => id.trim().toLowerCase());
  return Boolean(user?.id && ids.includes(user.id.toLowerCase()));
}

export async function createSellerClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl(), supabasePublishableKey(), {
    cookieOptions: sellerCookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (updates) => {
        try {
          for (const { name, value, options } of updates) store.set(name, value, options);
        } catch {
          // Las páginas solo leen las cookies. El proxy renueva la sesión.
        }
      },
    },
  });
}

export async function authenticatedSeller() {
  if (!authConfigured()) return null;
  const client = await createSellerClient();
  const { data: { user }, error } = await client.auth.getUser();
  return !error && isSeller(user) ? user : null;
}
