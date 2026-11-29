'use client';

import { useActionState } from 'react';
import { updateSupport } from '../atencion/actions';

const categories = { pedido: 'Pedido, entrega o pago', garantia: 'Garantía, devolución o retracto', datos: 'Datos personales', otra: 'Otra solicitud' };
const formatDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Bogota' });

function SupportCase({ item }) {
  const [state, submit, pending] = useActionState(updateSupport, null);
  const contactLink = /^3\d{9}$/.test(item.contact) ? `https://wa.me/57${item.contact}` : `mailto:${encodeURIComponent(item.contact)}`;
  return (
    <details className="seller-support-case">
      <summary>{categories[item.category]} · {item.status} · {formatDate.format(Date.parse(item.created_at))}</summary>
      <p><strong>{item.customer_name}</strong> · <a href={contactLink}>{item.contact}</a></p>
      <p>Radicado <code>{item.id}</code></p>
      {item.order_code && <p>Pedido <code>{item.order_code}</code></p>}
      <p className="seller-support-description">{item.description}</p>
      <form className="conversion-form" action={submit}>
        <input type="hidden" name="id" value={item.id} />
        <label>Estado de la solicitud <select name="status" defaultValue={item.status}>
          <option>Recibida</option><option>En revisión</option><option>Atendida</option>
        </select></label>
        <button className="button" disabled={pending}>{pending ? 'Guardando…' : 'Actualizar estado'}</button>
        {(state?.error || state?.message) && <p role="status">{state.error || state.message}</p>}
      </form>
    </details>
  );
}

export default function SupportInbox({ cases }) {
  return (
    <section className="care-card seller-support">
      <h2>Solicitudes de atención</h2>
      {cases.length ? <p>Responde por el medio indicado y actualiza el estado para que el cliente pueda consultarlo.</p> : <p>No hay solicitudes abiertas.</p>}
      {cases.map(item => <SupportCase key={item.id} item={item} />)}
    </section>
  );
}
