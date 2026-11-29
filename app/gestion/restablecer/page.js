import Link from 'next/link';
import { authenticatedSeller } from '../../lib/seller-auth';
import UpdatePasswordForm from './update-password-form';
import '../gestion.css';

export const metadata = {
  title: 'Nueva contraseña | Romero de Patio',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function ResetSellerPassword() {
  const seller = await authenticatedSeller();
  return (
    <main className="wrap conversion-panel">
      <Link className="text-link" href="/gestion">← Volver a Gestión</Link>
      <h1>Nueva contraseña</h1>
      {seller ? <UpdatePasswordForm /> : (
        <section className="care-card seller-login">
          <p>Este enlace venció o ya se usó. Solicita otro para el correo de vendedor.</p>
          <Link className="button" href="/gestion/recuperar">Solicitar otro enlace</Link>
        </section>
      )}
    </main>
  );
}
