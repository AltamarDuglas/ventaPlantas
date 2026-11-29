'use client';

import { useActionState } from 'react';
import { registerConversion } from './actions';

export default function ConversionForm({ event }) {
  const [state, submit, pending] = useActionState(registerConversion, null);
  const lead = event === 'Lead';

  return (
    <form className="care-card conversion-form" action={submit}>
      <h2>{lead ? 'Calificar contacto' : 'Registrar compra'}</h2>
      <input type="hidden" name="event" value={event} />
      <label>Clave de vendedor
        <input name="password" type="password" required maxLength={200} autoComplete="current-password" />
      </label>
      {!lead && <>
        <label>Referencia del pago
          <input name="reference" required minLength={3} maxLength={80} />
        </label>
        <label>Total pagado en COP
          <input name="amount" required inputMode="numeric" pattern="[0-9]{1,9}" maxLength={9} />
        </label>
      </>}
      <label>Celular del contacto{lead ? '' : ' (para medición en Meta)'}
        <input name="phone" type="tel" required={lead} maxLength={24} />
      </label>
      {lead
        ? <label className="check"><input type="checkbox" name="qualified" required /> Confirmé en el chat que quiere comprar y puede recibir el pedido en Montería.</label>
        : <label className="check"><input type="checkbox" name="paid" required /> Verifiqué que recibimos el pago.</label>}
      <label className="check">
        <input type="checkbox" name="permission" required={lead} />
        El cliente autorizó usar su teléfono para medir esta conversión con Meta.
      </label>
      <button className="button" disabled={pending}>{pending ? 'Guardando…' : lead ? 'Registrar lead' : 'Registrar compra'}</button>
      {state && <p role="status">{state.text}</p>}
    </form>
  );
}
