import Link from 'next/link';
import SiteFooter from './site-footer';
import { sellerDisclosure } from '../lib/legal';
import { sellerWhatsApp } from '../lib/product';

export function SellerInformation() {
  const seller = sellerDisclosure();
  return (
    <dl className="information-contact">
      <div><dt>Proyecto comercial</dt><dd>Romero de Patio</dd></div>
      {seller.name && <div><dt>Titular</dt><dd>{seller.name}</dd></div>}
      {seller.nit && <div><dt>NIT</dt><dd>{seller.nit}</dd></div>}
      <div><dt>Ciudad de operación</dt><dd>Montería, Córdoba, Colombia</dd></div>
      {seller.address && <div><dt>Dirección de notificación judicial</dt><dd>{seller.address}</dd></div>}
      {seller.email && <div><dt>Correo de atención</dt><dd><a href={`mailto:${seller.email}`}>{seller.email}</a></dd></div>}
      <div><dt>WhatsApp de atención</dt><dd><a href={`https://wa.me/${sellerWhatsApp()}`}>+{sellerWhatsApp()}</a></dd></div>
    </dl>
  );
}

export default function InformationPage({ category, title, intro, children, wide = false }) {
  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="brand" href="/">Romero<span> de Patio</span></Link>
          <Link className="text-link" href="/#pedidos">Ir a la tienda</Link>
        </div>
      </header>
      <main className={`wrap information-page${wide ? ' information-wide' : ''}`}>
        <header className="information-heading">
          <p className="eyebrow">{category}</p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </header>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
