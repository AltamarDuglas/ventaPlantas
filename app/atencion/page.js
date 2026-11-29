import InformationPage from '../components/information-page';
import { consumerAuthority } from '../lib/legal';
import { sellerWhatsApp } from '../lib/product';
import SupportForms from './support-forms';

export const metadata = { title: 'Atención y reclamos | Romero de Patio', description: 'Radica una petición, queja, reclamo o solicitud de privacidad y consulta su estado.' };

export default function SupportPage() {
  const number = sellerWhatsApp();
  return (
    <InformationPage category="Atención al cliente" title="Atención y reclamos" intro="Radica una solicitud sobre tu compra o tus datos personales. Guarda el radicado para consultar su estado.">
      <SupportForms />
      <div className="information-prose">
        <section><h2>Otros canales de atención</h2><p>Escríbenos al <a href={`https://wa.me/${number}`}>WhatsApp comercial</a> para recibir orientación. Si ya tienes un radicado, inclúyelo en tu mensaje. Respondemos las reclamaciones directas de consumo dentro del plazo aplicable de 15 días hábiles. También puedes consultar a la <a href={consumerAuthority}>Superintendencia de Industria y Comercio</a>.</p></section>
      </div>
    </InformationPage>
  );
}
