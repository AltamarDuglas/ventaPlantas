import Link from 'next/link';
import InformationPage from '../components/information-page';
import { consumerAuthority, consumerLaw, ecommerceLaw } from '../lib/legal';
import { deliveryPrice, formatCop } from '../lib/product';

export const metadata = { title: 'Entregas, devoluciones y garantías | Romero de Patio' };

export default function Deliveries() {
  return (
    <InformationPage category="Información de compra" title="Entregas y devoluciones" intro="Cómo coordinamos tu domicilio en Montería y qué hacer si hay un problema con tu pedido. Versión del 29 de noviembre de 2026.">
      <div className="information-prose">
        <section><h2>Domicilios y plazos</h2><p>El domicilio cuesta <strong>{formatCop(deliveryPrice)} por pedido en Montería</strong>. Confirma el barrio y la dirección con el vendedor. Te informaremos la cobertura y el plazo de entrega para que los aceptes al coordinar el pedido y antes de solicitar el pago por transferencia. Si no se pactó un plazo, se aplica el límite legal correspondiente de hasta 30 días calendario desde el día siguiente a la comunicación del pedido.</p><p>Si la planta no está disponible, te informaremos de inmediato y podemos acordar otra fecha si la solicitas. Si se excede el plazo acordado o aplicable, o falta disponibilidad del producto adquirido, puedes terminar la compra y solicitar la devolución íntegra de lo pagado, sin descuentos y dentro de los 15 días calendario aplicables. <a href={ecommerceLaw}>Ley 2439 de 2024</a></p></section>
        <section><h2>Si la planta llega dañada o recibes otra</h2><p>Presenta tu caso en <Link href="/atencion">Atención y reclamos</Link>. Si lo tienes, indica el código de pedido. Una foto de la planta y la maceta, tomada al recibirla, puede ayudarnos a revisar el caso. Puedes solicitar la garantía legal ante daños, defectos o diferencias frente a lo ofrecido. La solución que corresponda se determina de acuerdo con la ley y las características del producto. <a href={consumerLaw}>Estatuto del Consumidor</a></p></section>
        <section><h2>Cancelación y derecho de retracto</h2><p>Si quieres cancelar antes de la entrega, comunícalo en <Link href="/atencion">Atención y reclamos</Link> con tu código. Cuando el retracto aplique a una compra a distancia, se ejerce dentro de los cinco días hábiles siguientes a la entrega. Se devuelve el producto en las condiciones previstas por la ley. En los casos en que corresponda, el consumidor asume el transporte de esa devolución.</p><p>La ley contempla excepciones, entre ellas ciertos bienes perecederos o que puedan deteriorarse con rapidez. La procedencia se revisa según la naturaleza y circunstancias del producto entregado. Cuando procede el retracto en comercio electrónico, el reembolso no supera 15 días calendario tras ejercerlo y cumplir los requisitos aplicables de información y devolución. Al resolver el caso, informaremos las opciones de reembolso disponibles. <a href={consumerLaw}>Artículo 47 de la Ley 1480</a> · <a href={ecommerceLaw}>Ley 2439 de 2024</a></p></section>
        <section><h2>Pagos electrónicos y reversión</h2><p>Si se reúne lo exigido para la reversión de un pago electrónico, el trámite puede aplicar en casos como fraude, una operación no solicitada, falta de entrega, defecto o un producto distinto al pedido. Presenta la queja y avisa al emisor del instrumento de pago dentro del plazo legal de cinco días hábiles, contado según la causa de la reclamación. La reversión depende del medio de pago utilizado. <a href={consumerLaw}>Artículo 51 de la Ley 1480</a></p></section>
        <section><h2>Cómo hacer seguimiento</h2><p>Al enviar tu solicitud, conserva el radicado y úsalo para consultar el seguimiento en <Link href="/atencion">Atención y reclamos</Link>. También puedes consultar la orientación de la <a href={consumerAuthority}>Superintendencia de Industria y Comercio</a>.</p></section>
      </div>
    </InformationPage>
  );
}
