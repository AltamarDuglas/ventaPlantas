import Link from 'next/link';
import RecoveryRequestForm from './recovery-request-form';
import '../gestion.css';

export const metadata = {
  title: 'Recuperar acceso | Romero de Patio',
  robots: { index: false, follow: false },
};

export default function RecoverSellerAccess() {
  return (
    <main className="wrap conversion-panel">
      <Link className="text-link" href="/gestion">← Volver al acceso de vendedores</Link>
      <h1>Recupera tu acceso</h1>
      <p>Te enviaremos un enlace al correo de vendedor autorizado para que elijas una contraseña nueva.</p>
      <RecoveryRequestForm />
    </main>
  );
}
