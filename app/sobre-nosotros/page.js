import Link from 'next/link';
import InformationPage from '../components/information-page';

export const metadata = {
  title: 'Sobre nosotros | Romero de Patio',
  description: 'Un proyecto nacido en Montería para impulsar el mercado local de plantas y compartir el cuidado del paisaje del Sinú.',
};

const photo = 'https://commons.wikimedia.org/wiki/File:Atardecer_en_el_R%C3%ADo_Sin%C3%BA,_Monter%C3%ADa,_C%C3%B3rdoba.jpg';

export default function About() {
  return (
    <InformationPage category="Desde Montería, Córdoba" title="Una planta para empezar" intro="Romero de Patio nació en Montería, una ciudad de dos orillas atravesada por el río Sinú. Queremos que sea más fácil comprar plantas cerca de casa y que cada persona aprenda a cuidarlas." wide>
      <div className="about-story">
        <figure className="about-photo">
          <img src="/rio-sinu-monteria.webp" width={960} height={1280} alt="El sol se pone sobre el río Sinú en Montería" />
          <figcaption><a href={photo}>Atardecer en el Sinú · Maracome, Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Imagen redimensionada y convertida a WebP.</figcaption>
        </figure>
        <div className="about-copy information-prose">
          <section>
            <h2>La ciudad creció mirando al río</h2>
            <p>Mucho antes de que Montería tuviera su forma actual, pueblos indígenas del valle del Sinú ya habitaban este territorio. La historia que recoge la Alcaldía recuerda a los caciques sinuanos Ventura Molledo y Sebastián Alequenete, quienes participaron en las gestiones para establecer una población en la zona. Con los años, el río llevó viajeros y mercancías y dio a la ciudad un puerto y un oficio.</p>
            <p>Hoy, caminar por la Ronda del Sinú es volver a encontrarse con esa historia. Bajo la sombra de bongas y cauchos se cruzan quienes salen a caminar, quienes venden comida y quienes se sientan a mirar correr el agua. Los árboles de la ribera son parte de la vida cotidiana de la ciudad y ofrecen refugio a su fauna. <a href="https://www.monteria.gov.co/publicaciones/1066/historia-de-monteria/">Historia de Montería</a> · <a href="https://www.monteria.gov.co/planeacion/publicaciones/5275/monteria-territorio-de-biodiversidad/">Montería, territorio de biodiversidad</a></p>
          </section>
          <section>
            <h2>Las plantas también guardan memoria</h2>
            <p>En Córdoba, el tejido zenú en caña flecha muestra lo que puede construirse alrededor de una planta. Las comunidades artesanas preparan y trenzan su fibra para piezas como el sombrero vueltiao. Es un oficio vivo que merece reconocimiento por el conocimiento y el trabajo de quienes lo sostienen. <a href="https://artesaniasdecolombia.com.co/PortalAC/C_sector/cana-flecha_183">Artesanías de Colombia · Caña flecha</a></p>
            <p>El romero que ofrecemos viene de una tradición de cultivo mediterránea. Aquí lo elegimos porque cabe en un balcón soleado o en un patio pequeño y porque una ramita recién cortada hace que cultivar algo propio se sienta cercano. <a href="https://hort.extension.wisc.edu/articles/rosemary-rosemarinus-officinalis/">Universidad de Wisconsin · Origen y cultivo del romero</a></p>
          </section>
        </div>
      </div>
      <section className="about-purpose">
        <h2>Que la planta siga viva cuando llegue a casa</h2>
        <p>Empezamos con romero y queremos aportar a un mercado local de plantas donde también circule el conocimiento. Por eso compartimos un manual para que aprendas a elegir el sitio, revisar la humedad y cosechar sin agotar la planta. Cuidar una matera es una práctica cotidiana. La misma atención que le das a una hoja nueva cambia lo que ves al pasar junto a un árbol del barrio.</p>
        <p>Nos importa que ese interés se extienda a la vegetación del Sinú. Reutiliza una matera que todavía drene, riega cuando la tierra lo pide y deja en su sitio las plantas de las riberas. Nuestro compromiso empieza por enseñar esos cuidados y acercar el cultivo a más hogares de Montería.</p>
        <div className="actions"><Link href="/#cuidados" className="button">Leer el manual de cuidados</Link><Link href="/#pedidos" className="text-link">Pedir mi romero</Link></div>
      </section>
    </InformationPage>
  );
}
