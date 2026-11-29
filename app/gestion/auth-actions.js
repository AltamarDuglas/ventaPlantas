'use server';

import { redirect } from 'next/navigation';
import { authConfigured, createSellerClient, isSeller } from '../lib/seller-auth';
import { allowRequest, requestIp } from '../lib/store';

export async function login(_state, form) {
  const denied = { text: 'Revisa tus credenciales e inténtalo de nuevo.' };
  if (!authConfigured()) return { text: 'El acceso de vendedor está pendiente de configuración.' };
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = form.get('password');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
      typeof password !== 'string' || !password || password.length > 200) return denied;

  try {
    if (!await allowRequest('seller-ip', await requestIp()) || !await allowRequest('seller-email', email)) {
      return { text: 'Se alcanzó el límite de intentos. Espera unos minutos y vuelve a intentarlo.' };
    }
    const client = await createSellerClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !isSeller(data.user)) {
      if (data?.session) await client.auth.signOut({ scope: 'local' });
      return denied;
    }
  } catch (error) {
    console.error('Error de acceso de vendedor', error.message);
    return { text: 'No pudimos verificar el acceso. Intenta más tarde.' };
  }
  redirect('/gestion');
}

export async function logout() {
  if (authConfigured()) {
    const client = await createSellerClient();
    await client.auth.signOut({ scope: 'local' });
  }
  redirect('/gestion');
}
