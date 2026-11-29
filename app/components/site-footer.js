import Link from 'next/link';
import { consumerAuthority } from '../lib/legal';

export default function SiteFooter() {
  return (
    <footer className="wrap site-footer">
      <div>
        <Link className="brand" href="/">Romero<span> de Patio</span></Link>
        <p>Montería, Córdoba</p>
      </div>
      <nav className="footer-nav" aria-label="Información y atención">
        <Link href="/sobre-nosotros">Sobre nosotros</Link>
        <Link href="/privacidad">Privacidad y cookies</Link>
        <Link href="/terminos">Términos de compra</Link>
        <Link href="/entregas-y-devoluciones">Entregas y devoluciones</Link>
        <Link href="/atencion">Atención y reclamos</Link>
        <a href={consumerAuthority}>Protección al consumidor · SIC</a>
      </nav>
    </footer>
  );
}
