export const sources = {
  rhs: ['Royal Horticultural Society · Cultivo del romero', 'https://www.rhs.org.uk/herbs/rosemary/grow-your-own'],
  wisconsin: ['Universidad de Wisconsin · Cultivo, cosecha y propagación', 'https://hort.extension.wisc.edu/articles/rosemary-rosemarinus-officinalis/'],
  illinois: ['Universidad de Illinois · Riego y cultivo en maceta', 'https://extension.illinois.edu/herbs/rosemary'],
  delaware: ['Universidad de Delaware · Plagas y oídio', 'https://www.udel.edu/content/dam/udelImages/canr/pdfs/extension/factsheets/Rosemary.pdf'],
  carolina: ['Universidad Estatal de Carolina del Norte · Ficha del romero', 'https://plants.ces.ncsu.edu/plants/salvia-rosmarinus/'],
  ideam: ['IDEAM · Datos climáticos de Montería', 'https://bart.ideam.gov.co/cliciu/monter/tabla.htm'],
};

export const chapters = [
  {
    id: 'llegada', label: 'Primer día', icon: 'leaf', title: 'Cuando llegue tu planta',
    intro: 'Antes de regarla o cambiarla de maceta, revisa cómo llegó. Solo necesitas tus manos y un lugar con luz.',
    steps: [
      ['Destápala y mira debajo', 'Quita el envoltorio. Busca agujeros en la base. Si la maceta viene metida en otra de adorno, sácala para regar y deja que escurra antes de devolverla.'],
      ['Toca la tierra antes de agregar agua', 'Mete el dedo unos dos a tres centímetros, sin empujarlo contra los tallos. Si se siente húmeda y se te pega al dedo, espera. Si se siente seca a esa profundidad, riega y deja escurrir.'],
      ['Deja que se adapte', 'Si la maceta drena y la planta se ve bien, puedes dejarla allí mientras se adapta. Elige un rincón ventilado con sol suave de la mañana y aumenta la exposición durante varios días, sobre todo si venía de sombra.'],
    ],
    takeaway: 'Durante la primera semana, revisa la tierra a diario para descubrir cuánto tarda en secarse en tu casa.',
    narration: 'Cuando llegue tu romero, quita el envoltorio y busca agujeros debajo de la maceta. Mete el dedo unos dos a tres centímetros en la tierra. Si todavía está húmeda, espera. Si está seca, riega y deja escurrir. Elige un rincón ventilado con sol suave de la mañana y aumenta la exposición poco a poco. Durante la primera semana, revisa la tierra cada día.',
    sources: ['rhs', 'illinois'],
  },
  {
    id: 'luz', label: 'Luz y clima', icon: 'sun', title: 'Encuentra su lugar en casa',
    intro: 'El romero prefiere el sol directo. Busca unas seis horas al día cuando la planta ya se haya acostumbrado.',
    steps: [
      ['Distingue luz de sol directo', 'La luz es directa cuando los rayos caen sobre las hojas. Un patio luminoso puede pasar casi todo el día en sombra. Observa el lugar en la mañana, al mediodía y en la tarde antes de decidir.'],
      ['Aprovecha el sol de la mañana', 'Si venía de sombra, empieza con el sol suave de la mañana. Amplía el tiempo gradualmente. En una terraza con piso que se recalienta, evita que la maceta quede pegada a superficies muy calientes.'],
      ['Busca aire y un sitio bajo techo para los aguaceros', 'Deja espacio alrededor de las ramas. En días de lluvia repetida, mueve la maceta a un sitio luminoso y ventilado bajo un alero. Cuando pase la lluvia, devuelve la planta a su lugar soleado.'],
      ['Si solo tienes una ventana', 'Elige la ventana donde de verdad lleguen rayos a las hojas. Si los tallos se estiran hacia el vidrio y las nuevas hojas salen muy separadas, prueba un lugar con más sol y haz el cambio gradualmente.'],
    ],
    takeaway: 'En Montería hay calor todo el año y las lluvias cambian según el mes. Revisa el lugar después de varios aguaceros o varios días de calor fuerte.',
    narration: 'El romero disfruta unas seis horas de sol directo una vez adaptado. Comprueba que los rayos lleguen a sus hojas. Si venía de sombra, empieza con el sol suave de la mañana y aumenta el tiempo poco a poco. En Montería, déjalo en un sitio ventilado. Si hay aguaceros seguidos, pon la maceta bajo un alero luminoso hasta que pase la lluvia.',
    sources: ['rhs', 'carolina', 'ideam'],
  },
  {
    id: 'riego', label: 'Riego', icon: 'drop', title: 'Aprende a saber cuándo regar',
    intro: 'Revisa la tierra antes de cada riego. El calor, el viento, la lluvia y el tamaño de la maceta cambian cuánto tarda en secarse.',
    steps: [
      ['Haz la prueba del dedo', 'Revisa a unos dos a tres centímetros de profundidad. Si sientes humedad o se te pega tierra húmeda, espera y vuelve a mirar al día siguiente. Puedes levantar la maceta para aprender la diferencia de peso entre recién regada y seca.'],
      ['Riega despacio por encima de la tierra', 'Cuando la capa revisada esté seca, agrega agua poco a poco, repartida por toda la superficie. Detente cuando veas que sale por debajo. La cantidad depende del tamaño de la maceta.'],
      ['Deja que escurra y retira el agua sobrante', 'Vacía el plato o el recipiente decorativo. Si el agua sale enseguida por los lados y el centro sigue seco, haz una pausa breve y riega lentamente otra vez para humedecer la tierra de manera pareja.'],
      ['Ajusta después de calor o lluvia', 'En días muy calurosos, revisa a diario, especialmente si la maceta es pequeña. Después de un aguacero, verifica cuánto se mojó antes de regar. La revisión puede ser diaria aunque no corresponda regar ese día.'],
    ],
    takeaway: 'Si ves hojas caídas, toca primero la tierra. Una planta puede verse marchita tanto por falta de agua como por raíces demasiado mojadas.',
    narration: 'Antes de regar, mete el dedo unos dos a tres centímetros en la tierra. Si se siente húmeda, espera. Si se siente seca, vierte agua despacio sobre la tierra hasta que salga por los agujeros de abajo. Deja escurrir y vacía el plato. En días muy calurosos, revisa cada mañana. Si ves hojas caídas, toca la tierra antes de decidir.',
    sources: ['rhs', 'illinois', 'wisconsin'],
  },
  {
    id: 'maceta', label: 'Maceta y tierra', icon: 'pot', title: 'Dale espacio y salida al agua',
    intro: 'El sustrato es la mezcla que rodea las raíces. Debe dejar pasar el agua y el aire.',
    steps: [
      ['Usa un recipiente con agujeros abiertos', 'Revisa que el agua tenga por dónde salir y que el piso o un plato lleno no tape la base. Si tu matera decorativa no tiene agujeros, úsala como cubierta de una maceta interior que sí drene.'],
      ['Elige una mezcla suelta para macetas', 'Busca sustrato que drene bien. Como punto de partida, si la mezcla es pesada, puedes combinar tres partes de sustrato para macetas con una parte de gravilla hortícola. Mezcla el material en todo el sustrato. Evita la tierra arcillosa que queda hecha un bloque.'],
      ['Pasa a una maceta un poco mayor cuando haga falta', 'Revisa si las raíces rodean el bloque de tierra o si la maceta se seca enseguida a pesar de regar bien. Si toca trasplantar, saca el bloque con cuidado, colócalo a la misma altura, rellena los lados y riega para asentar la mezcla. Deja escurrir.'],
      ['Abona poco', 'Un romero recién comprado en un sustrato en buen estado puede esperar. Para una planta establecida que lleva mucho tiempo en la misma tierra, usa un abono apto para hierbas comestibles siguiendo la etiqueta. Primero corrige problemas de luz o riego.'],
    ],
    takeaway: 'Si riegas y el agua se queda estancada, revisa los agujeros y la mezcla antes del siguiente riego.',
    narration: 'Tu romero necesita una maceta con agujeros y tierra suelta. Si tienes una matera de adorno sin agujeros, deja dentro la maceta que sí drena y sácala para regar. Si trasplantas, elige una maceta un poco mayor y pon la planta a la misma altura. Riega para asentar la mezcla y deja que escurra bien.',
    sources: ['rhs', 'wisconsin'],
  },
  {
    id: 'cosecha', label: 'Cosecha y poda', icon: 'scissors', title: 'Corta una ramita y deja crecer el resto',
    intro: 'Cuando la planta esté adaptada y tenga brotes sanos, puedes empezar a cosechar pequeñas cantidades.',
    steps: [
      ['Busca una punta verde con hojas', 'Usa tijeras limpias y corta una punta tierna por encima de un par de hojas. Deja follaje en la rama. Para cocinar, enjuaga la ramita con agua potable.'],
      ['Cosecha poco cada vez', 'Para una planta pequeña, toma solo lo que necesites y espera a que reponga el crecimiento. En una planta sana y establecida, usa como tope orientativo una quinta parte en un solo corte.'],
      ['Recorta las puntas para darle forma', 'Haz recortes ligeros sobre ramas con hojas. Evita cortar hasta la madera vieja y pelada, porque puede no rebrotar. Una base algo leñosa es normal si las puntas siguen verdes.'],
    ],
    takeaway: 'Si la planta está recién trasplantada, muy marchita o perdiendo hojas, pospón la cosecha hasta que vuelva a crecer.',
    narration: 'Cuando tu romero tenga brotes sanos, elige una punta verde y córtala con tijeras limpias por encima de un par de hojas. Deja el resto de la rama con follaje. Toma pocas ramitas y espera a que la planta reponga su crecimiento. Evita cortar la madera vieja y pelada.',
    sources: ['rhs', 'wisconsin'],
  },
  {
    id: 'problemas', label: 'Señales de alerta', icon: 'search', title: 'Qué hacer si el romero se ve mal',
    intro: 'Un solo síntoma puede tener varias causas. Empieza por mirar la humedad de la tierra, la luz y las hojas por ambos lados.',
    steps: [
      ['Hojas caídas y tierra húmeda', 'Espera antes de agregar agua. Vacía el plato, revisa si los agujeros están libres y resguarda la maceta de la lluvia. Si la planta sigue empeorando y encuentras raíces oscuras y blandas o mal olor, puede haber pudrición. Pide ayuda con fotos antes de hacer una poda fuerte o volver a regar.'],
      ['Puntas secas y maceta muy ligera', 'Si la tierra también está seca, riega despacio y deja escurrir. Si el centro de la tierra sigue seco después del riego, repite despacio en varias pasadas cortas. Revisa luego la humedad antes de volver a regar.'],
      ['Polvo blanco sobre las hojas', 'La cara de abajo de una hoja de romero puede verse clara de forma natural. Un polvo blanco nuevo en parches sobre hojas o tallos puede ser oídio. Separa la maceta de otras plantas y mejora la ventilación.'],
      ['Telitas finas, bultos algodonosos o bichos pegados', 'Mira bajo las hojas y en las uniones de las ramas. Separa la planta mientras identificas la plaga. Toma una foto de cerca. Si usas un producto, verifica que esté indicado para hierbas comestibles y respeta lo que dice la etiqueta antes de cosechar.'],
    ],
    takeaway: 'Si pides ayuda, envía una foto de la planta completa, otra de las hojas afectadas y otra de la base de la maceta. Cuenta cuándo regaste por última vez.',
    narration: 'Si tu romero se ve caído, toca la tierra. Con tierra todavía húmeda, espera y revisa el drenaje. Si está seca y la maceta pesa poco, riega despacio y deja escurrir. Si aparecen telitas, bichos o parches de polvo blanco, separa la planta y toma fotos de las hojas por ambos lados para identificar el problema.',
    sources: ['wisconsin', 'delaware', 'carolina', 'rhs'],
  },
];

export const checklist = [
  { id: 'agujeros', label: 'Miré debajo y encontré agujeros libres.' },
  { id: 'lugar', label: 'Elegí un lugar con sol de mañana y buena ventilación.' },
  { id: 'humedad', label: 'Toqué la tierra para decidir si hacía falta regar.' },
  { id: 'plato', label: 'Comprobé que el plato o la cubierta estén sin agua acumulada.' },
  { id: 'revision', label: 'Ya sé dónde dejar la planta si caen aguaceros seguidos.' },
];

export const moistureOptions = [
  ['dry', 'Seca'],
  ['damp', 'Húmeda'],
  ['soaked', 'Empapada'],
];

export const symptomOptions = [
  ['none', 'Se ve bien'],
  ['wilt', 'Hojas caídas o puntas secas'],
  ['stretch', 'Tallos largos con pocas hojas'],
  ['pests', 'Polvo blanco, telitas o bichos'],
];

export function getCareAdvice(moisture, symptom) {
  const watering = {
    dry: { title: 'Riega despacio y deja escurrir', detail: 'Vierte agua sobre la tierra hasta que salga por debajo. Espera a que escurra y vacía el plato.', chapter: 'riego' },
    damp: { title: 'Espera y revisa mañana', detail: 'La maceta todavía tiene humedad. Deja pasar tiempo y vuelve a hacer la prueba del dedo antes de regar.', chapter: 'riego' },
    soaked: { title: 'Deja que salga el exceso de agua', detail: 'Vacía el plato o la cubierta, revisa la base y pon la maceta bajo un alero ventilado si sigue lloviendo. Espera a que la tierra se seque antes de volver a regar.', chapter: 'maceta' },
  }[moisture];
  if (!watering) return null;

  const extra = {
    wilt: moisture === 'dry'
      ? 'Revisa más tarde que la tierra se haya humedecido de manera pareja. Si la planta empeora, mira el capítulo de señales de alerta.'
      : 'Si aún se cae con tierra mojada o aparecen raíces blandas y oscuras, revisa si hay señales de pudrición.',
    stretch: 'Es posible que necesite más luz. Observa si los rayos llegan a las hojas y aumenta el sol poco a poco.',
    pests: 'Separa la maceta de las demás y mira el envés de las hojas. Toma una foto de los parches, telitas o bichos para identificarlos.',
  }[symptom];

  return { ...watering, extra, chapter: symptom === 'pests' || symptom === 'wilt' ? 'problemas' : symptom === 'stretch' ? 'luz' : watering.chapter };
}
