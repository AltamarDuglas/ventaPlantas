import Link from 'next/link';
import InformationPage, { SellerInformation } from '../components/information-page';
import { consumerAuthority, consumerLaw, ecommerceLaw } from '../lib/legal';
import { deliveryPrice, formatCop, plantPrice } from '../lib/product';

export const metadata = { title: 'Términos de compra | Romero de Patio', description: 'Condiciones del pedido, precios, medios de pago y atención en Montería.' };

export default function Terms() {
  return (
    <InformationPage category="Información legal" title="Términos de compra" intro="Estas condiciones describen cómo haces y verificas un pedido en Romero de Patio. Versión del 29 de noviembre de 2026.">
      <div className="information-prose">
        <section><h2>Identificación y atención</h2><SellerInformation /><p>Para preguntas, solicitudes, quejas o reclamos, usa <Link href="/atencion">Atención y reclamos</Link>.</p></section>
        <section><h2>Producto, precio y disponibilidad</h2><p>Ofrecemos romero vivo en maceta para cuidar en casa. Las imágenes muestran la especie y son ilustrativas, sin una escala de venta. Cada planta puede variar en forma y crecimiento. Las instrucciones básicas de luz, riego y tierra están en el <Link href="/#cuidados">manual de cuidados</Link>.</p><p>El precio publicado es de <strong>{formatCop(plantPrice)} por maceta</strong> y el domicilio en Montería cuesta <strong>{formatCop(deliveryPrice)} por pedido</strong>. El carrito muestra el total en pesos colombianos, incluidos los costos que correspondan, antes de que confirmes. El precio publicado aplica mientras figure como vigente en la tienda. La disponibilidad de plantas y la cobertura de entrega para la dirección indicada se confirman antes de solicitar una transferencia.</p></section>
        <section><h2>Cómo hacer el pedido</h2><ol><li>Revisa la cantidad y el total. Puedes volver al carrito y corregirlos.</li><li>Indica los datos de contacto y entrega, elige una forma de pago y confirma. Puedes salir del formulario antes de enviarlo.</li><li>Guarda el código que aparece. Es el comprobante de recepción del pedido y permite <Link href="/pedidos/confirmacion">consultar el pago</Link>. Usa WhatsApp para acordar la disponibilidad y el plazo de entrega. Si compraste por WhatsApp, conserva la confirmación de la conversación.</li></ol></section>
        <section><h2>Cómo pagas</h2><p>Puedes pagar por transferencia o en efectivo contra entrega. Para transferencia, espera los datos de pago y la confirmación del pedido por el WhatsApp comercial. La pantalla de pedido creado indica que recibimos la solicitud. El estado cambia cuando se verifica el pago.</p></section>
        <section><h2>Entrega, cancelación y derechos</h2><p>Consulta la <Link href="/entregas-y-devoluciones">política de entregas, devoluciones y garantías</Link> para reportar daños, pedir una cancelación o ejercer el retracto cuando corresponda. Se aplican los derechos y plazos de la legislación colombiana de protección al consumidor.</p><p>Si necesitas orientación independiente o atención de la autoridad de protección al consumidor, visita la <a href={consumerAuthority}>Superintendencia de Industria y Comercio</a>. <a href={consumerLaw}>Ley 1480 de 2011</a> · <a href={ecommerceLaw}>Ley 2439 de 2024</a></p></section>
      </div>
    </InformationPage>
  );
}
