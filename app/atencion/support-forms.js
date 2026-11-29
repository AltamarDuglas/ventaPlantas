'use client';

import Link from 'next/link';
import { startTransition, useActionState, useRef, useState, useSyncExternalStore } from 'react';
import { checkSupport, submitSupport } from './actions';

const formatDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Bogota' });
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function Receipt({ data }) {
  return (
    <div className="support-receipt" role="status">
      <p><strong>Estado</strong> · {data.status}</p>
      <p><strong>Radicado</strong><br /><code>{data.id}</code></p>
      <p><strong>Fecha y hora de recepción</strong><br /><time dateTime={data.createdAt}>{formatDate.format(Date.parse(data.createdAt))}</time> (hora de Colombia)</p>
    </div>
  );
}

function RequestForm({ reset }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [state, submit, pending] = useActionState(submitSupport, null);
  const [draft, setDraft] = useState({ name: '', contact: '', category: '', order_code: '', description: '', privacy: false });
  const requestId = useRef(null);

  function update(event) {
    const { name, value, checked, type } = event.target;
    setDraft(current => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function send(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    requestId.current ??= crypto.randomUUID();
    form.set('request_id', requestId.current);
    startTransition(() => submit(form));
  }

  if (state?.id) return <div className="support-card"><h2>Solicitud radicada</h2><Receipt data={state} /><button className="order-text-button" type="button" onClick={reset}>Radicar otra solicitud</button></div>;

  return (
    <form className="support-card" method="post" onSubmit={send}>
      <h2>Radicar una solicitud</h2>
      <label>Nombre <input name="name" autoComplete="name" minLength={2} maxLength={70} value={draft.name} onChange={update} required /></label>
      <label>Correo o WhatsApp de 10 dígitos <input name="contact" maxLength={254} value={draft.contact} onChange={update} required /></label>
      <label>Motivo <select name="category" value={draft.category} onChange={update} required>
        <option value="" disabled>Selecciona el motivo</option>
        <option value="pedido">Pedido, entrega o pago</option>
        <option value="garantia">Garantía, devolución o retracto</option>
        <option value="datos">Mis datos personales</option>
        <option value="otra">Otra petición o queja</option>
      </select></label>
      <label>Código del pedido (opcional) <input name="order_code" maxLength={36} value={draft.order_code} onChange={update} /></label>
      <label>Cuéntanos qué pasó y qué necesitas <textarea name="description" rows={4} minLength={10} maxLength={1500} value={draft.description} onChange={update} required /></label>
      <p>Escribe solo los datos necesarios. Evita incluir contraseñas o números de tarjeta.</p>
      <div hidden><label>Sitio web <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="support-check"><input type="checkbox" name="privacy" checked={draft.privacy} onChange={update} required /><span>Autorizo el uso de mis datos para atender esta solicitud. <Link href="/privacidad" target="_blank">Política de privacidad</Link>.</span></label>
      <button className="button" disabled={!ready || pending}>{pending ? 'Radicando…' : 'Enviar solicitud'}</button>
      {state?.error && <p role="alert">{state.error}</p>}
      {state?.reset && <button className="order-text-button" type="button" onClick={reset}>Empezar otra solicitud</button>}
    </form>
  );
}

export default function SupportForms() {
  const [state, submit, pending] = useActionState(checkSupport, null);
  const [draft, setDraft] = useState(0);
  return (
    <div className="support-grid">
      <RequestForm key={draft} reset={() => setDraft(value => value + 1)} />
      <form className="support-card" action={submit}>
        <h2>Consultar radicado</h2>
        <label>Radicado recibido <input name="radicado" maxLength={36} required /></label>
        <button className="button" disabled={pending}>{pending ? 'Consultando…' : 'Consultar estado'}</button>
        {state?.error && <p role="alert">{state.error}</p>}
        {state?.id && <Receipt data={state} />}
      </form>
    </div>
  );
}
