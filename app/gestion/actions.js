'use server';

import { createHash, timingSafeEqual } from 'node:crypto';

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const fields = 'id,event_name,phone_hash,amount_cop,occurred_at,meta_sent_at';

function message(text) {
  return { text };
}

async function database(query, options = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const response = await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/romero_conversions?${new URLSearchParams(query)}`, {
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

async function sendToMeta(row) {
  const dataset = process.env.META_DATASET_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const version = process.env.META_GRAPH_API_VERSION || 'v25.0';
  if (!/^\d+$/.test(dataset ?? '') || !token || !/^v\d+\.\d+$/.test(version)) {
    return message('Guardado en Supabase. Configura Meta y vuelve a enviar el mismo registro.');
  }

  const now = Date.now();
  const eventTime = Date.parse(row.occurred_at);
  if (now - eventTime >= 7 * 86400000) {
    return message('Guardado en Supabase. Se venció el plazo de Meta para enviar este evento.');
  }

  const lease = new Date(now + 60000).toISOString();
  const [claimed] = await database({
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
    const response = await fetch(`https://graph.facebook.com/${version}/${dataset}/events`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: [event] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok || (await response.json()).events_received !== 1) {
      throw new Error(`Meta HTTP ${response.status}`);
    }
    const [updated] = await database(claim, {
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

export async function registerConversion(_state, form) {
  const password = form.get('password');
  const expected = process.env.CONVERSIONS_ADMIN_KEY;
  if (!expected || expected.length < 32 || typeof password !== 'string' || password.length > 200 ||
    !timingSafeEqual(Buffer.from(sha256(password), 'hex'), Buffer.from(sha256(expected), 'hex'))) {
    return message('Clave de vendedor incorrecta o sin configurar.');
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    return message('La conexión de la aplicación con Supabase está pendiente de configuración.');
  }

  const eventName = form.get('event');
  const hasPermission = form.get('permission') === 'on';
  const phone = String(form.get('phone') ?? '').trim().replace(/[+\s()-]/g, '').replace(/^57(?=3\d{9}$)/, '');
  if (hasPermission && !/^3\d{9}$/.test(phone)) return message('Indica un celular colombiano válido para el envío a Meta.');
  const phoneHash = hasPermission ? sha256(`57${phone}`) : null;

  let reference;
  let amount = null;
  if (eventName === 'Lead') {
    if (!phoneHash || form.get('qualified') !== 'on') {
      return message('Verifica el interés del contacto, la posibilidad de entrega y la autorización para medir la conversión.');
    }
    reference = phoneHash;
  } else if (eventName === 'Purchase') {
    reference = String(form.get('reference') ?? '').trim().toUpperCase();
    const input = String(form.get('amount') ?? '').trim();
    amount = Number(input);
    if (form.get('paid') !== 'on' || !/^[A-Z0-9][A-Z0-9._-]{2,79}$/.test(reference) ||
      !/^\d{1,9}$/.test(input) || amount < 1) {
      return message('Verifica el pago e indica una referencia válida y el total en pesos, sin puntos ni comas.');
    }
  } else {
    return message('Tipo de registro inválido.');
  }

  let row;
  try {
    [row] = await database({ on_conflict: 'event_name,reference', select: fields }, {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=representation',
      body: { event_name: eventName, reference, amount_cop: amount, phone_hash: phoneHash },
    });
    if (!row) {
      [row] = await database({ event_name: `eq.${eventName}`, reference: `eq.${reference}`, select: fields });
      if (!row || row.amount_cop !== amount || row.phone_hash !== phoneHash) {
        return message('La referencia ya está registrada con otros datos. Revisa el pedido original.');
      }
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
