import MetaPixel from './meta-pixel';

const cuidados = [
  { icon: '☀', title: 'Mucho sol', text: 'Busca un lugar con unas seis horas de sol directo. Si la planta venía de sombra, aumenta su exposición poco a poco.' },
  { icon: '◒', title: 'Riego a medida', text: 'Revisa la tierra con el dedo. Si la capa superior está seca, riega hasta que el agua salga por debajo de la maceta.' },
  { icon: '≋', title: 'Buen drenaje', text: 'Usa una maceta con agujeros y un sustrato suelto. Vacía el plato después de regar y resguarda la planta de aguaceros prolongados.' },
  { icon: '✂', title: 'Cosecha ligera', text: 'Corta las puntas verdes que necesites con tijeras limpias. Deja suficiente follaje para que la planta siga creciendo.' },
];

export default function Home() {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const configuredNumber = process.env.WHATSAPP_NUMBER?.trim();
  const number = /^57\d{10}$/.test(configuredNumber ?? '') ? configuredNumber : '573235189860';
  const message = '¡Hola! Quiero pedir hoy 1 romero en maceta por $18.000 COP con domicilio incluido en Montería. ¿Me confirman a qué hora podrían entregármelo?';
  const whatsapp = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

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
            <p className="hero-price"><strong>$15.000 COP</strong> por maceta</p>
            <div className="actions">
              <a className="button" href={whatsapp}>Pedir por WhatsApp <span aria-hidden="true">↗</span></a>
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
            <p className="eyebrow">Guía de cuidados</p>
            <h2 id="care-title">Así crece tu romero</h2>
            <p className="section-copy">En los días calurosos de Montería, revisa el sustrato con más frecuencia y ajusta el riego según la humedad de la tierra.</p>
            <div className="care-grid">
              {cuidados.map(({ icon, title, text }) => (
                <article className="care-card" key={title}>
                  <span className="care-icon" aria-hidden="true">{icon}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap order" id="pedidos" aria-labelledby="order-title">
          <div>
            <p className="eyebrow">Pedidos en Montería</p>
            <h2 id="order-title">Romero en maceta</h2>
            <dl className="order-details">
              <div><dt>Precio por maceta</dt><dd>$15.000 COP</dd></div>
              <div><dt>Domicilio en Montería</dt><dd>$3.000 COP</dd></div>
              <div className="order-total"><dt>Total por una maceta con domicilio</dt><dd>$18.000 COP</dd></div>
            </dl>
            <p>Pago por transferencia o en efectivo contra entrega.</p>
          </div>
          <a className="button button-light" href={whatsapp}>Pedir por WhatsApp <span aria-hidden="true">↗</span></a>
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
