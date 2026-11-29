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

export async function requestSellerPasswordReset(_state, form) {
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { text: 'Escribe el correo asociado a tu cuenta de vendedor.' };
  }

  const generic = { text: 'Si el correo pertenece a un vendedor autorizado, recibirás un enlace para crear una contraseña nueva. Revisa también el correo no deseado.' };
  const sellers = (process.env.ROMERO_SELLER_EMAILS ?? '').split(',').map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (!authConfigured() || !sellers.includes(email)) return generic;

  try {
    if (!await allowRequest('seller-reset-ip', await requestIp()) || !await allowRequest('seller-reset-email', email)) {
      return { text: 'Se alcanzó el límite de solicitudes. Espera unos minutos antes de intentarlo otra vez.' };
    }
    const client = await createSellerClient();
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://venta-plantas.vercel.app/auth/callback',
    });
    if (error) {
      console.error('No se pudo solicitar el restablecimiento de contraseña', error.message);
      return { text: 'No pudimos enviar el enlace. Inténtalo más tarde o solicita ayuda por WhatsApp.' };
    }
    return generic;
  } catch (error) {
    console.error('Error al solicitar el restablecimiento de contraseña', error.message);
    return { text: 'No pudimos enviar el enlace. Inténtalo más tarde o solicita ayuda por WhatsApp.' };
  }
}

export async function updateSellerPassword(_state, form) {
  if (!authConfigured()) return { text: 'El acceso de vendedor está pendiente de configuración.' };
  const password = form.get('password');
  const confirmation = form.get('confirm_password');
  if (typeof password !== 'string' || password.length < 12 || password.length > 200) {
    return { text: 'Usa una contraseña de al menos 12 caracteres.' };
  }
  if (password !== confirmation) return { text: 'Las contraseñas no coinciden.' };

  try {
    const client = await createSellerClient();
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError || !isSeller(user)) return { text: 'El enlace venció o no es válido. Solicita otro para tu correo de vendedor.' };
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      console.error('No se pudo actualizar la contraseña del vendedor', error.message);
      return { text: 'Supabase no aceptó la nueva contraseña. Prueba con otra de al menos 12 caracteres.' };
    }
    return { done: true, text: 'Contraseña actualizada. Ya puedes iniciar sesión en Gestión.' };
  } catch (error) {
    console.error('Error al actualizar la contraseña del vendedor', error.message);
    return { text: 'No pudimos actualizar la contraseña. Solicita un enlace nuevo e inténtalo otra vez.' };
  }
}

export async function logout() {
  if (authConfigured()) {
    const client = await createSellerClient();
    await client.auth.signOut({ scope: 'local' });
  }
  redirect('/gestion');
}
