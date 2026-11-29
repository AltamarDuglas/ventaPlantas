'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { updateSellerPassword } from '../auth-actions';

export default function UpdatePasswordForm() {
  const [state, submit, pending] = useActionState(updateSellerPassword, null);
  return (
    <form className="care-card conversion-form seller-login" action={submit}>
      {state?.done ? <>
        <p role="status">{state.text}</p>
        <Link className="button" href="/gestion">Ir a iniciar sesión</Link>
      </> : <>
        <p>Elige una contraseña segura de al menos 12 caracteres.</p>
        <label>Nueva contraseña
          <input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={200} required />
        </label>
        <label>Repite la contraseña
          <input type="password" name="confirm_password" autoComplete="new-password" minLength={12} maxLength={200} required />
        </label>
        <button className="button" disabled={pending}>{pending ? 'Guardando…' : 'Guardar contraseña'}</button>
        {state && <p role="alert">{state.text}</p>}
      </>}
    </form>
  );
}
