'use client';

import { useActionState } from 'react';
import { requestSellerPasswordReset } from '../auth-actions';

export default function RecoveryRequestForm() {
  const [state, submit, pending] = useActionState(requestSellerPasswordReset, null);
  return (
    <form className="care-card conversion-form seller-login" action={submit}>
      <label>Correo de vendedor
        <input type="email" name="email" autoComplete="username" maxLength={254} required />
      </label>
      <button className="button" disabled={pending}>{pending ? 'Enviando…' : 'Enviar enlace'}</button>
      {state && <p role="status">{state.text}</p>}
    </form>
  );
}
