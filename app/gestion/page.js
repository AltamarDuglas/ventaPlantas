import { notFound } from 'next/navigation';
import { authenticatedSeller, authConfigured } from '../lib/seller-auth';
import { database } from '../lib/store';
import { logout } from './auth-actions';
import { MetaConnectionTest, SellerLogin, SellerOrders } from './seller-panel';
import SupportInbox from './support-inbox';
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
  let cases = [];
  if (seller) {
    const [orders, support] = await Promise.allSettled([
      database('romero_orders', { select: 'id,customer_name,amount_cop', order: 'created_at.desc', limit: '20' }),
      database('romero_support', { select: 'id,category,customer_name,contact,order_code,description,status,created_at', status: 'neq.Atendida', order: 'created_at.asc', limit: '30' }),
    ]);
    if (orders.status === 'fulfilled') recent = orders.value;
    else console.error('Error al listar pedidos', orders.reason.message);
    if (support.status === 'fulfilled') cases = support.value;
    else console.error('Error al listar solicitudes', support.reason.message);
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
          <SupportInbox cases={cases} />
          <MetaConnectionTest />
        </>
      ) : <SellerLogin />}
    </main>
  );
}
