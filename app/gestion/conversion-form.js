'use client';

import { useActionState, useState } from 'react';
import { registerConversion } from './actions';

export default function ConversionForm({ event, orderId, paid, preferredMethod }) {
  const [state, submit, pending] = useActionState(registerConversion, null);
  const [method, setMethod] = useState(preferredMethod ?? '');
  const lead = event === 'Lead';

  return (
    <form className="care-card conversion-form" action={submit}>
      <h2>{lead ? 'Calificar contacto' : 'Registrar compra'}</h2>
      <input type="hidden" name="event" value={event} />
      <input type="hidden" name="order_id" value={orderId} />
      {!lead && paid && <p>Este pedido ya tiene un pago registrado. Usa los mismos datos si quedó pendiente el envío a Meta.</p>}
      {!lead && <>
        <label>Forma de pago
          <select name="method" value={method} onChange={event => setMethod(event.target.value)} required>
            <option value="">Selecciona cómo pagó</option>
            <option value="transfer">Transferencia</option>
            <option value="cash">Efectivo contra entrega</option>
          </select>
        </label>
        {method === 'transfer' && <label>Referencia de la transferencia
          <input name="reference" required minLength={3} maxLength={80} />
        </label>}
      </>}
      {lead
        ? <label className="check"><input type="checkbox" name="qualified" required /> Confirmé en el chat que quiere comprar y puede recibir el pedido en Montería.</label>
        : <label className="check"><input type="checkbox" name="paid" required /> Verifiqué que recibimos el pago completo.</label>}
      <label className="check">
        <input type="checkbox" name="permission" required={lead} />
        El cliente autorizó usar su teléfono para medir esta conversión con Meta.
      </label>
      <button className="button" disabled={pending}>{pending ? 'Guardando…' : lead ? 'Registrar lead' : 'Registrar compra'}</button>
      {state && <p role="status">{state.text}</p>}
    </form>
  );
}
