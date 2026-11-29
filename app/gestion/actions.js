'use server';

import { createHash, randomUUID } from 'node:crypto';
import { authenticatedSeller } from '../lib/seller-auth';
import { allowRequest, database } from '../lib/store';
import { orderTokenPattern } from '../lib/product';
import { metaConfiguration, postMetaEvent } from '../lib/meta';

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const fields = 'id,event_name,phone_hash,amount_cop,occurred_at,meta_sent_at,order_id';

function message(text) {
  return { text };
}

const conversions = (query, options) => database('romero_conversions', query, options);

async function findOrder(token) {
  if (!orderTokenPattern.test(token)) return null;
  const [order] = await database('romero_orders', { id: `eq.${token}`, select: 'id,customer_name,phone,quantity,amount_cop,created_at,delivery_address,delivery_neighborhood,payment_method' });
  return order;
}

export async function lookupOrder(_state, form) {
  if (!await authenticatedSeller()) return message('Inicia sesión para buscar un pedido.');
  try {
    const order = await findOrder(String(form.get('token') ?? '').trim());
    if (!order) return message('No encontramos ese código de pedido.');
    const [purchase] = await conversions({ order_id: `eq.${order.id}`, event_name: 'eq.Purchase', select: 'id' });
    return { order, paid: Boolean(purchase) };
  } catch (error) {
    console.error('Error al buscar pedido', error.message);
    return message('No pudimos consultar el pedido. Intenta de nuevo.');
  }
}

async function sendToMeta(row) {
  const config = metaConfiguration();
  if (!config) {
    return message('Guardado en Supabase. Configura Meta y vuelve a enviar el mismo registro.');
  }

  const now = Date.now();
  const eventTime = Date.parse(row.occurred_at);
  if (now - eventTime >= 7 * 86400000) {
    return message('Guardado en Supabase. Se venció el plazo de Meta para enviar este evento.');
  }

  const lease = new Date(now + 60000).toISOString();
  const [claimed] = await conversions({
    id: `eq.${row.id}`,
    meta_sent_at: 'is.null',
    or: `(meta_claim_until.is.null,meta_claim_until.lt.${new Date(now).toISOString()})`,
    select: 'id',
  }, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: { meta_claim_until: lease },
  });
  if (!claimed) return message('El registro ya se envió o se está enviando. Si sigue pendiente, vuelve a intentarlo en un minuto.');

  const claim = { id: `eq.${row.id}`, meta_claim_until: `eq.${lease}` };
  const event = {
    event_name: row.event_name,
    event_id: row.id,
    event_time: Math.floor(eventTime / 1000),
    action_source: 'chat',
    user_data: { ph: [row.phone_hash] },
    ...(row.event_name === 'Purchase' ? { custom_data: { currency: 'COP', value: row.amount_cop } } : {}),
  };

  try {
    await postMetaEvent(config, event);
    const [updated] = await conversions(claim, {
      method: 'PATCH',
      prefer: 'return=representation',
      body: { meta_sent_at: new Date().toISOString(), meta_claim_until: null },
    });
    if (!updated) throw new Error('Meta confirmation was not saved');
    return message('Guardado en Supabase y recibido por Meta.');
  } catch (error) {
    console.error('Error de envío de conversión', error.message);
    return message('Guardado en Supabase. El envío a Meta quedó pendiente. Repite el mismo registro en un minuto.');
  }
}

export async function testMetaConnection(_state, form) {
  const seller = await authenticatedSeller();
  if (!seller?.email) return message('Inicia sesión como vendedor para probar Meta.');
  const code = String(form.get('test_code') ?? '').trim().toUpperCase();
  if (!/^TEST[A-Z0-9]{1,28}$/.test(code)) return message('Copia el código TEST de Probar eventos.');
  if (form.get('permission') !== 'on') return message('Autoriza el uso de tu correo de vendedor para esta prueba.');
  const config = metaConfiguration();
  if (!config) return message('Falta el ID del píxel o conjunto de datos y el token de Conversions API en Vercel.');

  try {
    if (!await allowRequest('seller-email', `meta-test:${seller.id}`)) return message('Espera unos minutos antes de repetir la prueba.');
    await postMetaEvent(config, {
      event_name: 'RomeroConnectionTest',
      event_id: randomUUID(),
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'system_generated',
      opt_out: true,
      user_data: { em: [sha256(seller.email.trim().toLowerCase())] },
    }, code);
    return message('Meta aceptó RomeroConnectionTest. Búscalo en Probar eventos como un evento del servidor.');
  } catch (error) {
    console.error('Error en la prueba de Meta', error.message);
    const detail = /^Meta HTTP \d{3}(?: \(código \d+\))?$/.test(error.message) ? ` ${error.message}.` : '';
    return message(`No pudimos completar la prueba.${detail} Revisa el token, el conjunto de datos y el código TEST.`);
  }
}

export async function registerConversion(_state, form) {
  const seller = await authenticatedSeller();
  if (!seller) return message('Inicia sesión para registrar una confirmación.');

  const eventName = form.get('event');
  if (eventName !== 'Lead' && eventName !== 'Purchase') return message('Tipo de registro inválido.');

  let order;
  try {
    order = await findOrder(String(form.get('order_id') ?? '').trim());
  } catch (error) {
    console.error('Error al consultar pedido', error.message);
    return message('No pudimos consultar el pedido. Intenta de nuevo.');
  }
  if (!order) return message('Busca un código de pedido válido.');
  const hasPermission = form.get('permission') === 'on';
  const phoneHash = hasPermission ? sha256(`57${order.phone}`) : null;
  let reference;
  const amount = eventName === 'Purchase' ? order.amount_cop : null;
  if (eventName === 'Lead') {
    if (!phoneHash || form.get('qualified') !== 'on') {
      return message('Verifica el interés del contacto, la posibilidad de entrega y la autorización para medir la conversión.');
    }
    reference = phoneHash;
  } else {
    if (form.get('paid') !== 'on') return message('Verifica que recibiste el pago completo.');
    const method = form.get('method');
    const receipt = String(form.get('reference') ?? '').trim().toUpperCase();
    if (method === 'cash') reference = `EFECTIVO-${order.id}`;
    else if (method === 'transfer' && /^[A-Z0-9][A-Z0-9._-]{2,79}$/.test(receipt)) reference = `TRANSFERENCIA-${receipt}`;
    else return message('Selecciona una forma de pago válida e indica la referencia si fue por transferencia.');
  }

  let row;
  try {
    if (eventName === 'Purchase') {
      [row] = await conversions({ order_id: `eq.${order.id}`, event_name: 'eq.Purchase', select: `${fields},reference` });
      if (row && row.reference !== reference) return message('Este pedido ya tiene un pago confirmado con otra referencia.');
    }
    if (!row) [row] = await conversions({ on_conflict: 'event_name,reference', select: fields }, {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=representation',
      body: { event_name: eventName, reference, amount_cop: amount, phone_hash: phoneHash, order_id: order.id, seller_id: seller.id },
    });
    if (!row) {
      [row] = await conversions({ event_name: `eq.${eventName}`, reference: `eq.${reference}`, select: fields });
    }
    if (!row || row.amount_cop !== amount || row.phone_hash !== phoneHash ||
      (eventName === 'Purchase' && row.order_id !== order.id)) {
      return message('La referencia ya está registrada con otros datos. Revisa el pedido original.');
    }
  } catch (error) {
    console.error('Error de registro de conversión', error.message);
    return message('Supabase no confirmó el registro. Puedes repetirlo con la misma referencia.');
  }
  if (row.meta_sent_at) return message('Este registro ya fue guardado y recibido por Meta.');
  if (!row.phone_hash) return message('Compra guardada en Supabase sin compartirla con Meta.');
  try {
    return await sendToMeta(row);
  } catch (error) {
    console.error('Error al iniciar el envío de la conversión', error.message);
    return message('Guardado en Supabase. Vuelve a enviar el mismo registro para reintentar Meta.');
  }
}
