import MetaPixel from './meta-pixel';
import RomeroGuide from './romero-guide/guide';
import OrderForm from './pedidos/order-form';
import { deliveryPrice, formatCop, orderTotal, plantPrice, sellerWhatsApp } from './lib/product';
import './romero-guide/guide.css';

export default function Home() {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;

  return (
    <>
      <header className="site-header" id="inicio">
        <div className="wrap header-inner">
          <a className="brand" href="#inicio">Romero<span> de Patio</span></a>
          <nav aria-label="Navegación principal">
            <a href="#cuidados">Cuidados</a>
            <a className="nav-order" href="#pedidos">Pedidos <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero wrap" aria-labelledby="titulo">
          <div className="hero-copy">
            <p className="eyebrow">Montería · Córdoba</p>
            <h1 id="titulo">Romero fresco,<br /><em>siempre a mano.</em></h1>
            <p className="intro">Lleva a casa una planta de romero. Dale un rincón soleado en tu patio o balcón y corta una ramita fresca cada vez que cocines.</p>
            <p className="hero-price"><strong>{formatCop(plantPrice)}</strong> por maceta</p>
            <div className="actions">
              <a className="button" href="#pedidos">Hacer mi pedido</a>
              <a className="text-link" href="#cuidados">Cómo cuidarlo <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <figure className="hero-photo">
            <img src="/romero.webp" alt="Planta de romero en una maceta de terracota" fetchPriority="high" />
            <figcaption>Salvia rosmarinus</figcaption>
          </figure>
        </section>

        <section className="care" id="cuidados" aria-labelledby="care-title">
          <div className="wrap">
            <p className="eyebrow">Manual interactivo · Montería</p>
            <h2 id="care-title">Cuida tu primer romero</h2>
            <p className="section-copy">Aprende qué hacer desde el día que llega. Lee o escucha los pasos y usa la revisión rápida cuando tengas dudas sobre tu planta.</p>
            <RomeroGuide />
          </div>
        </section>

        <section className="wrap order" id="pedidos" aria-labelledby="order-title">
          <div>
            <p className="eyebrow">Pedidos en Montería</p>
            <h2 id="order-title">Romero en maceta</h2>
            <dl className="order-details">
              <div><dt>Precio por maceta</dt><dd>{formatCop(plantPrice)}</dd></div>
              <div><dt>Domicilio en Montería</dt><dd>{formatCop(deliveryPrice)}</dd></div>
              <div className="order-total"><dt>Total por una maceta con domicilio</dt><dd>{formatCop(orderTotal(1))}</dd></div>
            </dl>
            <p>Pago por transferencia o en efectivo contra entrega.</p>
          </div>
          <OrderForm number={sellerWhatsApp()} />
        </section>
      </main>

      <footer className="wrap site-footer">
        <a className="brand" href="#inicio">Romero<span> de Patio</span></a>
        <p>Montería, Córdoba</p>
      </footer>
      {/^\d+$/.test(pixel ?? '') && <MetaPixel id={pixel} />}
    </>
  );
}
