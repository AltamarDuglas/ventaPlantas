'use client';

import { startTransition, useActionState, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { deliveryPrice, formatCop, maxQuantity, orderTokenPattern, orderTotal, paymentMethods, plantPrice } from '../lib/product';
import { createOrder } from './actions';
import { draftStorageKey, orderStorageKey, savedOrder } from './browser-order';
import './order-form.css';

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function readOrder(value) {
  try {
    const order = JSON.parse(value);
    return orderTokenPattern.test(order?.id) && Number.isInteger(order.amount) && Number.isInteger(order.quantity) ? order : null;
  } catch { return null; }
}

function CheckoutProgress({ step }) {
  return (
    <ol className="checkout-progress" aria-label="Progreso de la compra">
      {['Carrito', 'Entrega y pago', 'Confirmación'].map((label, index) => (
        <li key={label} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
          <span aria-hidden="true">{index < step ? '✓' : index + 1}</span>{label}
        </li>
      ))}
    </ol>
  );
}

function CheckoutTotal({ count, amount }) {
  return (
    <dl className="checkout-total">
      <div><dt>{count} {count === 1 ? 'maceta' : 'macetas'}</dt><dd>{formatCop(amount - deliveryPrice)}</dd></div>
      <div><dt>Domicilio en Montería</dt><dd>{formatCop(deliveryPrice)}</dd></div>
      <div className="checkout-grand-total"><dt>Total a pagar</dt><dd>{formatCop(amount)}</dd></div>
    </dl>
  );
}

function AskOnWhatsApp({ number, count = 1, verify = false }) {
  const quantity = Number.isInteger(count) && count >= 1 && count <= maxQuantity ? count : 1;
  const product = quantity === 1 ? '1 romero en maceta' : `${quantity} romeros en maceta`;
  const message = verify
    ? `¡Hola! Intenté pedir ${product} en la página. ¿Me ayudan a verificar si llegó el pedido y coordinar la entrega en Montería?`
    : `¡Hola! Quiero pedir hoy ${product} por ${formatCop(orderTotal(quantity))} con domicilio incluido en Montería. ¿A qué hora podrían entregármelo?`;
  return <a className="button" href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}>{verify ? 'Consultar por WhatsApp' : 'Pedir por WhatsApp'}</a>;
}

function WhatsAppOrder({ number, count }) {
  return (
    <div className="order-entry checkout-entry">
      <h3>Pide tu romero por WhatsApp</h3>
      <p>Confirma la disponibilidad y coordina la entrega en Montería con el vendedor.</p>
      <AskOnWhatsApp number={number} count={count} />
    </div>
  );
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
    <div className="order-entry checkout-entry" aria-live="polite">
      <CheckoutProgress step={2} />
      <h3>Pedido creado</h3>
      <CheckoutTotal count={order.quantity} amount={order.amount} />
      {Object.hasOwn(paymentMethods, order.payment ?? '') && <p><strong>{paymentMethods[order.payment].label}</strong> · {paymentMethods[order.payment].detail}</p>}
      <p>Envía el código por WhatsApp para coordinar la entrega. Puedes consultar el pago desde esta página.</p>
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
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [step, setStep] = useState(0);
  const [contact, setContact] = useState({ name: '', phone: '', neighborhood: '', address: '', payment: '' });
  const [consent, setConsent] = useState({ terms: false, data: false });
  const [quantity, setQuantity] = useState('1');
  const [state, submit, pending] = useActionState(createOrder, null);
  const request = useRef(null);

  useEffect(() => {
    if (state?.id) {
      const { id, quantity, amount, payment } = state;
      try { localStorage.setItem(orderStorageKey, JSON.stringify({ id, quantity, amount, payment })); } catch {}
      try { sessionStorage.removeItem(draftStorageKey); } catch {}
    }
  }, [state]);

  if (state?.id) return <OrderReceipt order={state} number={number} onReset={onReset} />;
  if (state?.offline) return <WhatsAppOrder number={number} count={Number(quantity)} />;

  function changeStep(next) {
    setStep(next);
    requestAnimationFrame(() => {
      const heading = document.getElementById('checkout-heading');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'nearest' });
    });
  }

  function updateContact(event) {
    const { name, value } = event.target;
    setContact(current => ({ ...current, [name]: value }));
  }

  function send(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!request.current) {
      let savedDraft;
      try { savedDraft = sessionStorage.getItem(draftStorageKey); } catch {}
      request.current = orderTokenPattern.test(savedDraft ?? '') ? savedDraft : crypto.randomUUID();
      try { sessionStorage.setItem(draftStorageKey, request.current); } catch {}
    }
    data.set('request_id', request.current);
    startTransition(() => submit(data));
  }

  const count = Number(quantity);
  const validCount = Number.isInteger(count) && count >= 1 && count <= maxQuantity;
  if (step === 0) {
    return (
      <form className="order-entry checkout-entry" onSubmit={event => { event.preventDefault(); if (validCount) changeStep(1); }}>
        <CheckoutProgress step={0} />
        <h3 id="checkout-heading" tabIndex={-1}>Tu carrito</h3>
        <div className="checkout-product">
          <img src="/romero.webp" alt="" width={56} height={56} loading="lazy" />
          <p><strong>Romero en maceta</strong><small>{formatCop(plantPrice)} por unidad</small></p>
          <label>Cantidad
            <input type="number" name="cart-quantity" value={quantity} onChange={event => setQuantity(event.target.value)} min={1} max={maxQuantity} required />
          </label>
        </div>
        {validCount && <CheckoutTotal count={count} amount={orderTotal(count)} />}
        <button className="button" disabled={!ready || !validCount}>Continuar con la entrega</button>
      </form>
    );
  }

  return (
    <form className="order-entry checkout-entry" method="post" onSubmit={send}>
      <CheckoutProgress step={1} />
      <h3 id="checkout-heading" tabIndex={-1}>Entrega y pago</h3>
      <p>Compra como invitado · Domicilio en Montería</p>
      <input type="hidden" name="quantity" value={quantity} />
      <div className="checkout-fields">
        <label>Tu nombre <input name="name" autoComplete="name" value={contact.name} onChange={updateContact} required minLength={2} maxLength={70} /></label>
        <label>Tu WhatsApp
          <input type="tel" name="phone" autoComplete="tel-national" inputMode="numeric" pattern="3[0-9]{9}" title="10 dígitos, empezando por 3" placeholder="10 dígitos, sin +57" value={contact.phone} onChange={updateContact} maxLength={10} required />
        </label>
        <label>Barrio <input name="neighborhood" autoComplete="address-level3" value={contact.neighborhood} onChange={updateContact} required minLength={2} maxLength={80} /></label>
        <label>Dirección <input name="address" autoComplete="address-line1" placeholder="Calle, número y apto. si aplica" value={contact.address} onChange={updateContact} required minLength={5} maxLength={150} /></label>
      </div>
      <fieldset className="checkout-payment">
        <legend>¿Cómo quieres pagar?</legend>
        {Object.entries(paymentMethods).map(([value, { label, detail }]) => (
          <label key={value}>
            <input type="radio" name="payment" value={value} checked={contact.payment === value} onChange={updateContact} required />
            <span><strong>{label}</strong><small>{detail}</small></span>
          </label>
        ))}
      </fieldset>
      <div hidden><label>Sitio web <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <CheckoutTotal count={count} amount={orderTotal(count)} />
      <small>Por WhatsApp acuerdas la disponibilidad y el plazo de entrega antes de hacer una transferencia.</small>
      <label className="checkout-legal">
        <input type="checkbox" name="accept_terms" required checked={consent.terms} onChange={event => setConsent({ ...consent, terms: event.target.checked })} />
        <span>Acepto los <Link href="/terminos" target="_blank">términos de compra</Link> y la <Link href="/entregas-y-devoluciones" target="_blank">política de entregas y devoluciones</Link>.</span>
      </label>
      <label className="checkout-legal">
        <input type="checkbox" name="authorize_data" required checked={consent.data} onChange={event => setConsent({ ...consent, data: event.target.checked })} />
        <span>Autorizo usar mis datos para gestionar este pedido. <Link href="/privacidad" target="_blank">Política de privacidad</Link>.</span>
      </label>
      <div className="order-entry-actions">
        <button className="button" disabled={pending}>{pending ? 'Creando pedido…' : 'Confirmar pedido'}</button>
        <button className="order-text-button" type="button" disabled={pending} onClick={() => changeStep(0)}>Editar carrito</button>
      </div>
      {state?.error && <p role="alert">{state.error}</p>}
      {state?.contact && <AskOnWhatsApp number={number} count={count} verify />}
      {state?.reset && <button className="order-text-button" type="button" onClick={onReset}>Empezar otro pedido</button>}
    </form>
  );
}

export default function OrderForm({ number, onlineAvailable }) {
  const [reset, setReset] = useState(0);
  const stored = useSyncExternalStore(subscribe, savedOrder, () => '');
  const order = reset ? null : readOrder(stored);

  function startOver() {
    try { localStorage.removeItem(orderStorageKey); } catch {}
    try { sessionStorage.removeItem(draftStorageKey); } catch {}
    setReset(value => value + 1);
  }

  if (order) return <OrderReceipt order={order} number={number} onReset={startOver} />;
  if (!onlineAvailable) return <WhatsAppOrder number={number} />;
  return <NewOrder key={reset} number={number} onReset={startOver} />;
}
