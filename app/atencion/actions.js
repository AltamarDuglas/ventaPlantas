'use server';

import { revalidatePath } from 'next/cache';
import { authenticatedSeller } from '../lib/seller-auth';
import { allowRequest, database, databaseConfigured, requestIp } from '../lib/store';
import { orderTokenPattern } from '../lib/product';
import { policyVersion } from '../lib/legal';

const lookupFields = 'id,status,created_at';
const feedback = (error) => ({ error });

export async function submitSupport(_state, form) {
  if (form.get('website')) return feedback('Revisa tu solicitud e inténtalo de nuevo.');
  if (!databaseConfigured()) return feedback('La radicación está temporalmente fuera de servicio. Usa el WhatsApp de atención.');
  const request_id = String(form.get('request_id') ?? '');
  const order_code = String(form.get('order_code') ?? '').trim().toLowerCase() || null;
  const customer_name = String(form.get('name') ?? '').trim();
  const contact = String(form.get('contact') ?? '').trim().toLowerCase();
  const category = form.get('category');
  const description = String(form.get('description') ?? '').trim();
  if (!orderTokenPattern.test(request_id) || (order_code && !orderTokenPattern.test(order_code))) return feedback('Revisa el código del pedido. Puedes dejarlo vacío.');
  if (customer_name.length < 2 || customer_name.length > 70 || contact.length > 254 ||
      !/^(?:3\d{9}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(contact)) return feedback('Indica tu nombre y un correo válido o un WhatsApp colombiano de 10 dígitos.');
  if (!['pedido', 'garantia', 'datos', 'otra'].includes(category) || description.length < 10 || description.length > 1500) {
    return feedback('Selecciona el motivo y describe tu solicitud en 10 a 1.500 caracteres.');
  }
  if (form.get('privacy') !== 'on') return feedback('Autoriza el uso de tus datos para atender la solicitud.');
  try {
    if (!await allowRequest('orders-ip', `pqr-create:${await requestIp()}`) ||
        !await allowRequest('orders-phone', `pqr-contact:${contact}`)) return feedback('Hay varios intentos recientes. Intenta de nuevo en unos minutos.');
    const fields = `${lookupFields},category,customer_name,contact,order_code,description`;
    let [row] = await database('romero_support', { request_id: `eq.${request_id}`, select: fields });
    if (!row) {
      [row] = await database('romero_support', { select: fields, on_conflict: 'request_id' }, {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates,return=representation',
        body: { request_id, category, customer_name, contact, order_code, description, privacy_version: policyVersion },
      });
      if (!row) [row] = await database('romero_support', { request_id: `eq.${request_id}`, select: fields });
    }
    if (row?.customer_name !== customer_name || row.contact !== contact || row.category !== category ||
        row.order_code !== order_code || row.description !== description) return { error: 'Esa solicitud ya se radicó con otros datos. Inicia una nueva.', reset: true };
    return { id: row.id, status: row.status, createdAt: row.created_at };
  } catch (error) {
    console.error('Error al radicar solicitud', error.message);
    return feedback('No pudimos confirmar la radicación. Reintenta con los mismos datos o usa nuestro canal de atención.');
  }
}

export async function checkSupport(_state, form) {
  const id = String(form.get('radicado') ?? '').trim();
  if (!orderTokenPattern.test(id)) return feedback('Escribe el radicado completo.');
  if (!databaseConfigured()) return feedback('La consulta está temporalmente fuera de servicio. Usa el WhatsApp de atención.');
  try {
    if (!await allowRequest('orders-ip', `pqr-lookup:${await requestIp()}`)) return feedback('Espera unos minutos antes de volver a consultar.');
    const [row] = await database('romero_support', { id: `eq.${id}`, select: lookupFields });
    return row ? { id: row.id, status: row.status, createdAt: row.created_at } : feedback('No encontramos ese radicado.');
  } catch (error) {
    console.error('Error al consultar radicado', error.message);
    return feedback('No pudimos consultar el radicado. Inténtalo de nuevo.');
  }
}

export async function updateSupport(_state, form) {
  if (!await authenticatedSeller()) return feedback('Inicia sesión para gestionar solicitudes.');
  const id = String(form.get('id') ?? '');
  const status = form.get('status');
  if (!orderTokenPattern.test(id) || !['Recibida', 'En revisión', 'Atendida'].includes(status)) return feedback('Selecciona un estado válido.');
  try {
    const [row] = await database('romero_support', { id: `eq.${id}`, select: 'id,status' }, {
      method: 'PATCH', prefer: 'return=representation', body: { status },
    });
    if (!row) return feedback('No encontramos esa solicitud.');
  } catch (error) {
    console.error('Error al actualizar solicitud', error.message);
    return feedback('No pudimos actualizarla. Inténtalo de nuevo.');
  }
  revalidatePath('/gestion');
  return { message: 'Estado actualizado.' };
}
