import { notFound } from 'next/navigation';
import ConversionForm from './conversion-form';
import './gestion.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Gestión de pedidos | Romero de Patio',
  robots: { index: false, follow: false },
};

export default function Gestion() {
  if ((process.env.CONVERSIONS_ADMIN_KEY?.length ?? 0) < 32) notFound();

  return (
    <main className="wrap conversion-panel">
      <a className="text-link" href="/">← Volver a la tienda</a>
      <h1>Gestión de pedidos</h1>
      <div className="conversion-grid">
        <ConversionForm event="Lead" />
        <ConversionForm event="Purchase" />
      </div>
    </main>
  );
}
