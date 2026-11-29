'use client';

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { formatCop, maxQuantity, orderTokenPattern, orderTotal } from '../lib/product';
import { createOrder } from './actions';
import { draftStorageKey, orderStorageKey, savedOrder } from './browser-order';
import './order-form.css';

const subscribe = () => () => {};

function readOrder(value) {
  try {
    const order = JSON.parse(value);
    return orderTokenPattern.test(order?.id) && Number.isInteger(order.amount) && Number.isInteger(order.quantity) ? order : null;
  } catch { return null; }
}

function OrderReceipt({ order, number, onReset }) {
  const [status, setStatus] = useState('');
  const message = `¡Hola! Ya hice el pedido ${order.id} por ${formatCop(order.amount)} con domicilio en Montería. ¿Me confirman la hora de entrega?`;
  const whatsapp = order.whatsapp ?? `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(order.id);
      setStatus('Código copiado.');
    } catch {
      setStatus('Puedes seleccionar y copiar el código arriba.');
    }
  }

  return (
    <div className="order-entry" aria-live="polite">
      <h3>Pedido creado</h3>
      <p>{order.quantity} {order.quantity === 1 ? 'maceta' : 'macetas'} · {formatCop(order.amount)} con domicilio</p>
      <p>Comparte el código por WhatsApp para acordar la entrega. El pago queda pendiente hasta que el vendedor lo confirme.</p>
      <p className="order-code"><strong>Código del pedido</strong><code>{order.id}</code></p>
      <div className="order-entry-actions">
        <a className="button" href={whatsapp}>Enviar pedido por WhatsApp</a>
        <a className="order-text-button" href="/pedidos/confirmacion">Consultar estado del pago</a>
        <button className="order-text-button" type="button" onClick={copy}>Copiar código</button>
        <button className="order-text-button" type="button" onClick={onReset}>Hacer otro pedido</button>
      </div>
      {status && <small role="status">{status}</small>}
    </div>
  );
}

function NewOrder({ number, onReset }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [state, submit, pending] = useActionState(createOrder, null);
  const request = useRef(null);

  useEffect(() => {
    if (state?.id) {
      const { id, quantity, amount } = state;
      try { localStorage.setItem(orderStorageKey, JSON.stringify({ id, quantity, amount })); } catch {}
      try { sessionStorage.removeItem(draftStorageKey); } catch {}
    }
  }, [state]);

  if (state?.id) return <OrderReceipt order={state} number={number} onReset={onReset} />;

  function send(data) {
    if (!request.current) {
      let savedDraft;
      try { savedDraft = sessionStorage.getItem(draftStorageKey); } catch {}
      request.current = orderTokenPattern.test(savedDraft ?? '') ? savedDraft : crypto.randomUUID();
      try { sessionStorage.setItem(draftStorageKey, request.current); } catch {}
    }
    data.set('request_id', request.current);
    submit(data);
  }

  const count = Number(quantity);
  return (
    <form className="order-entry" action={send}>
      <h3>Haz tu pedido</h3>
      <label>Tu nombre <input name="name" autoComplete="name" value={name} onChange={event => setName(event.target.value)} required minLength={2} maxLength={70} /></label>
      <label>Tu WhatsApp
        <input type="tel" name="phone" autoComplete="tel-national" inputMode="numeric" pattern="3[0-9]{9}" title="10 dígitos, empezando por 3" placeholder="10 dígitos, sin +57" value={phone} onChange={event => setPhone(event.target.value)} maxLength={10} required />
      </label>
      <label>Cantidad
        <input type="number" name="quantity" value={quantity} onChange={event => setQuantity(event.target.value)} min={1} max={maxQuantity} required />
      </label>
      <div hidden><label>Sitio web <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <p>Usamos tu nombre y celular para coordinar este pedido.</p>
      {Number.isInteger(count) && count >= 1 && count <= maxQuantity && <p><strong>Total con domicilio · {formatCop(orderTotal(count))}</strong></p>}
      <button className="button" disabled={pending}>{pending ? 'Creando pedido…' : 'Crear pedido'}</button>
      {state?.error && <p role="alert">{state.error}</p>}
      {state?.reset && <button className="order-text-button" type="button" onClick={onReset}>Empezar otro pedido</button>}
    </form>
  );
}

export default function OrderForm({ number }) {
  const [reset, setReset] = useState(0);
  const stored = useSyncExternalStore(subscribe, savedOrder, () => '');
  const order = reset ? null : readOrder(stored);

  function startOver() {
    try { localStorage.removeItem(orderStorageKey); } catch {}
    try { sessionStorage.removeItem(draftStorageKey); } catch {}
    setReset(value => value + 1);
  }

  if (order) return <OrderReceipt order={order} number={number} onReset={startOver} />;
  return <NewOrder key={reset} number={number} onReset={startOver} />;
}
