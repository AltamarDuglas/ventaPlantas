'use server';

import { allowRequest, database, databaseConfigured, requestIp } from '../lib/store';
import { formatCop, maxQuantity, orderTokenPattern, orderTotal, paymentMethods, sellerWhatsApp } from '../lib/product';
import { policyVersion } from '../lib/legal';

const orderFields = 'id,customer_name,phone,quantity,amount_cop,delivery_address,delivery_neighborhood,payment_method';
const errorMessage = (error) => ({ error });

export async function createOrder(_state, form) {
  if (form.get('website')) return errorMessage('No pudimos crear el pedido. Revisa los datos e inténtalo de nuevo.');
  if (!databaseConfigured()) return { offline: true };

  const customer_name = String(form.get('name') ?? '').trim().replace(/\s+/g, ' ').normalize('NFC');
  const phone = String(form.get('phone') ?? '').trim();
  const rawQuantity = String(form.get('quantity') ?? '');
  const quantity = Number(rawQuantity);
  const request_id = String(form.get('request_id') ?? '');
  const delivery_address = String(form.get('address') ?? '').trim().replace(/\s+/g, ' ').normalize('NFC');
  const delivery_neighborhood = String(form.get('neighborhood') ?? '').trim().replace(/\s+/g, ' ').normalize('NFC');
  const payment_method = String(form.get('payment') ?? '');

  if (!/^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$/u.test(customer_name) ||
      (customer_name.match(/\p{L}/gu)?.length ?? 0) < 2 || customer_name.length > 70) {
    return errorMessage('Escribe un nombre de 2 a 70 caracteres. Puedes usar letras, espacios, apóstrofes y guiones.');
  }
  if (!/^3\d{9}$/.test(phone)) return errorMessage('Escribe un celular colombiano de 10 dígitos que empiece por 3.');
  if (!/^\d{1,2}$/.test(rawQuantity) || quantity < 1 || quantity > maxQuantity) {
    return errorMessage(`Elige entre 1 y ${maxQuantity} macetas.`);
  }
  if (!orderTokenPattern.test(request_id)) return errorMessage('Recarga la página e inténtalo de nuevo.');
  if (delivery_address.length < 5 || delivery_address.length > 150 ||
      delivery_neighborhood.length < 2 || delivery_neighborhood.length > 80) {
    return errorMessage('Escribe una dirección completa y el barrio de entrega en Montería.');
  }
  if (!Object.hasOwn(paymentMethods, payment_method)) return errorMessage('Elige cómo quieres pagar.');
  if (form.get('accept_terms') !== 'on' || form.get('authorize_data') !== 'on') {
    return errorMessage('Revisa los términos de compra y autoriza el uso de los datos necesarios para gestionar tu pedido.');
  }

  try {
    if (!await allowRequest('orders-ip', await requestIp()) || !await allowRequest('orders-phone', phone)) {
      return errorMessage('Hubo varios intentos recientes. Espera unos minutos antes de intentar otro pedido.');
    }

    const lookup = { request_id: `eq.${request_id}`, select: orderFields };
    let [row] = await database('romero_orders', lookup);
    if (!row) {
      [row] = await database('romero_orders', { on_conflict: 'request_id', select: orderFields }, {
        method: 'POST',
        prefer: 'resolution=ignore-duplicates,return=representation',
        body: {
          request_id, customer_name, phone, quantity, amount_cop: orderTotal(quantity), delivery_address, delivery_neighborhood,
          payment_method, terms_version: policyVersion, privacy_version: policyVersion, accepted_at: new Date().toISOString(),
        },
      });
      if (!row) [row] = await database('romero_orders', lookup);
    }
    if (row?.customer_name !== customer_name || row.phone !== phone || row.quantity !== quantity ||
        row.delivery_address !== delivery_address || row.delivery_neighborhood !== delivery_neighborhood || row.payment_method !== payment_method) {
      return { error: 'Este intento ya tiene otros datos. Puedes empezar otro pedido.', reset: true };
    }

    const message = `¡Hola! Soy ${row.customer_name}. Ya hice el pedido ${row.id} de ${row.quantity} ${row.quantity === 1 ? 'maceta de romero' : 'macetas de romero'} por ${formatCop(row.amount_cop)} con domicilio en Montería. ¿Me confirman la hora de entrega?`;
    return { id: row.id, quantity: row.quantity, amount: row.amount_cop, payment: row.payment_method, whatsapp: `https://wa.me/${sellerWhatsApp()}?text=${encodeURIComponent(message)}` };
  } catch (error) {
    console.error('No se pudo registrar el pedido', error.message);
    return { error: 'No pudimos verificar el pedido. Reintenta con los mismos datos o consulta por WhatsApp antes de hacer otro pedido.', contact: true };
  }
}

export async function checkOrderPayment(_state, form) {
  const token = String(form.get('token') ?? '').trim();
  if (!orderTokenPattern.test(token)) return errorMessage('Escribe el código completo de tu pedido.');
  if (!databaseConfigured()) return errorMessage('La consulta de pedidos se está habilitando.');

  try {
    if (!await allowRequest('orders-ip', `status:${await requestIp()}`)) {
      return errorMessage('Hubo varias consultas recientes. Espera unos minutos y vuelve a intentarlo.');
    }
    const [order] = await database('romero_orders', { id: `eq.${token}`, select: 'id,quantity,amount_cop' });
    if (!order) return errorMessage('No encontramos ese pedido. Revisa el código e inténtalo de nuevo.');

    const [paid] = await database('romero_conversions', {
      order_id: `eq.${order.id}`,
      event_name: 'eq.Purchase',
      select: 'id,phone_hash,meta_sent_at,amount_cop',
    });
    const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
    const sameDataset = (process.env.META_DATASET_ID || pixel) === pixel;
    const sentTime = paid?.meta_sent_at ? Date.parse(paid.meta_sent_at) : NaN;
    const age = Date.now() - sentTime;
    const purchase = sameDataset && paid?.phone_hash && age >= 0 && age < 86400000
      ? { id: paid.id, amount: paid.amount_cop, expiresAt: sentTime + 86400000 }
      : null;

    return { paid: Boolean(paid), amount: order.amount_cop, quantity: order.quantity, purchase };
  } catch (error) {
    console.error('No se pudo consultar el estado del pedido', error.message);
    return errorMessage('No pudimos consultar el pedido. Vuelve a intentarlo.');
  }
}
