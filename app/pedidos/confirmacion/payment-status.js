'use client';

import { useActionState, useState, useSyncExternalStore } from 'react';
import MetaPixel from '../../meta-pixel';
import { formatCop, orderTokenPattern } from '../../lib/product';
import { checkOrderPayment } from '../actions';
import { savedOrder } from '../browser-order';
import '../order-form.css';

const subscribe = () => () => {};

function savedToken() {
  try {
    const id = JSON.parse(savedOrder())?.id;
    return orderTokenPattern.test(id) ? id : '';
  } catch { return ''; }
}

export default function PaymentStatus({ pixel }) {
  const saved = useSyncExternalStore(subscribe, savedToken, () => '');
  const [draft, setDraft] = useState(null);
  const [state, submit, pending] = useActionState(checkOrderPayment, null);

  return (
    <>
      <main className="wrap payment-page">
        <a className="text-link" href="/#pedidos">Volver a la tienda</a>
        <h1>Estado de tu pedido</h1>
        <form className="order-entry payment-form" action={submit}>
          <label>Código del pedido
            <input name="token" value={draft ?? saved} onChange={event => setDraft(event.target.value)} maxLength={36} required />
          </label>
          <button className="button" disabled={pending}>{pending ? 'Consultando…' : 'Consultar pago'}</button>
          {state?.error && <p role="alert">{state.error}</p>}
        </form>
        {state && !state.error && (
          <section className="order-entry payment-form" aria-live="polite">
            <h2>{state.paid ? 'Pago confirmado' : 'Pendiente de pago'}</h2>
            <p>{state.quantity} {state.quantity === 1 ? 'maceta' : 'macetas'} · {formatCop(state.amount)} con domicilio</p>
            <p>{state.paid ? 'Gracias por tu compra. Puedes empezar con el manual de cuidados.' : 'El vendedor aún debe confirmar que recibió el pago.'}</p>
            {state.paid && <a className="text-link" href="/#cuidados">Abrir el manual de cuidados</a>}
          </section>
        )}
      </main>
      {pixel && <MetaPixel id={pixel} purchase={state?.purchase ?? null} />}
    </>
  );
}
