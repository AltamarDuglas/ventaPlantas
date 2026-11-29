import { notFound } from 'next/navigation';
import { authenticatedSeller, authConfigured } from '../lib/seller-auth';
import { database } from '../lib/store';
import { logout } from './auth-actions';
import { MetaConnectionTest, SellerLogin, SellerOrders } from './seller-panel';
import './gestion.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Gestión de pedidos | Romero de Patio',
  robots: { index: false, follow: false },
};

export default async function Gestion() {
  if (!authConfigured()) notFound();
  const seller = await authenticatedSeller();
  let recent = [];
  if (seller) {
    try {
      recent = await database('romero_orders', { select: 'id,customer_name,amount_cop', order: 'created_at.desc', limit: '20' });
    } catch (error) {
      console.error('Error al listar pedidos', error.message);
    }
  }

  return (
    <main className="wrap conversion-panel">
      <a className="text-link" href="/">← Volver a la tienda</a>
      <h1>Gestión de pedidos</h1>
      {seller ? (
        <>
          <form className="seller-session" action={logout}>
            <span>{seller.email}</span>
            <button type="submit">Cerrar sesión</button>
          </form>
          <SellerOrders recent={recent} />
          <MetaConnectionTest />
        </>
      ) : <SellerLogin />}
    </main>
  );
}
