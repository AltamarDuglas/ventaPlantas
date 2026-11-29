'use client';

import { startTransition, useActionState } from 'react';
import Link from 'next/link';
import { formatCop, paymentMethods } from '../lib/product';
import { lookupOrder, testMetaConnection } from './actions';
import { login } from './auth-actions';
import ConversionForm from './conversion-form';

export function SellerLogin() {
  const [state, submit, pending] = useActionState(login, null);
  return (
    <form className="care-card conversion-form seller-login" action={submit}>
      <h2>Acceso de vendedores</h2>
      <label>Correo <input type="email" name="email" autoComplete="username" maxLength={254} required /></label>
      <label>Contraseña <input type="password" name="password" autoComplete="current-password" maxLength={200} required /></label>
      <button className="button" disabled={pending}>{pending ? 'Verificando…' : 'Iniciar sesión'}</button>
      <Link className="seller-recovery-link" href="/gestion/recuperar">¿Olvidaste tu contraseña?</Link>
      {state && <p role="alert">{state.text}</p>}
    </form>
  );
}

export function MetaConnectionTest() {
  const [state, submit, pending] = useActionState(testMetaConnection, null);
  return (
    <details className="care-card seller-meta-test">
      <summary>Probar conexión con Meta</summary>
      <form className="conversion-form" action={submit}>
        <p>Deja abierta la pestaña Probar eventos de Meta y pega su código. La prueba envía RomeroConnectionTest.</p>
        <label>Código de prueba de Meta
          <input name="test_code" placeholder="TEST…" maxLength={32} autoComplete="off" required />
        </label>
        <label className="check"><input type="checkbox" name="permission" required /> Autorizo usar mi correo de vendedor, convertido en hash, para esta prueba.</label>
        <button className="button" disabled={pending}>{pending ? 'Enviando…' : 'Enviar prueba a Meta'}</button>
        {state && <p role="status">{state.text}</p>}
      </form>
    </details>
  );
}

export function SellerOrders({ recent }) {
  const [state, submit, pending] = useActionState(lookupOrder, null);
  const order = state?.order;

  function open(token) {
    const form = new FormData();
    form.set('token', token);
    startTransition(() => submit(form));
  }

  return (
    <div className="seller-orders">
      <form className="care-card conversion-form seller-login" action={submit}>
        <h2>Buscar un pedido</h2>
        <label>Código del pedido <input name="token" maxLength={36} required /></label>
        <button className="button" disabled={pending}>{pending ? 'Buscando…' : 'Buscar pedido'}</button>
        {state?.text && <p role="status">{state.text}</p>}
      </form>

      {order && (
        <section key={order.id} aria-labelledby="seller-order-title">
          <div className="care-card seller-order-summary">
            <h2 id="seller-order-title">Pedido de {order.customer_name}</h2>
            <p><code>{order.id}</code></p>
            <p>{order.quantity} {order.quantity === 1 ? 'maceta' : 'macetas'} · {formatCop(order.amount_cop)} · {state.paid ? 'Pago registrado' : 'Pendiente de pago'}</p>
            {order.delivery_address && <p>Entrega en {order.delivery_address}, {order.delivery_neighborhood}, Montería</p>}
            {order.payment_method && <p>El cliente eligió {paymentMethods[order.payment_method]?.label.toLowerCase()}.</p>}
            <p>WhatsApp del comprador <a href={`https://wa.me/57${order.phone}`}>{order.phone}</a></p>
          </div>
          <div className="conversion-grid">
            <ConversionForm event="Lead" orderId={order.id} />
            <ConversionForm event="Purchase" orderId={order.id} paid={state.paid} preferredMethod={order.payment_method} />
          </div>
        </section>
      )}

      <section className="care-card seller-recent" aria-labelledby="seller-recent-title">
        <h2 id="seller-recent-title">Pedidos recientes</h2>
        {recent.length === 0 ? <p>Sin pedidos recientes para mostrar.</p> : (
          <ul>
            {recent.map(item => (
              <li key={item.id}>
                <button type="button" disabled={pending} onClick={() => open(item.id)}>
                  {item.customer_name} · {formatCop(item.amount_cop)} · {item.id.slice(0, 8)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
