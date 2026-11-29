# ventaPlantas

Romero de Patio es una landing de plantas de romero en Montería, creada con Next.js y React.

## Desarrollo local

Ejecuta `npm install` y luego `npm run dev`. Abre http://localhost:3000. Ejecuta `npm run build` para comprobar la compilación de producción.

## Pedidos y despliegue

Importa el repositorio en Vercel como proyecto de Next.js. La landing usa el número de WhatsApp del negocio. Para cambiarlo, configura `WHATSAPP_NUMBER` empezando por `57` y seguido de los diez dígitos, sin espacios ni signo de suma. En local, define la variable en `.env.local`. En Vercel, vuelve a desplegar después de cambiarla.

Para activar el carrito, añade `SUPABASE_URL` y `SUPABASE_SECRET_KEY` al entorno **Production** en Vercel y vuelve a desplegar. Si esas variables faltan durante la compilación, la tienda ofrece el pedido directo por WhatsApp. Un pedido por ese canal se coordina manualmente y no genera por sí solo un código de pedido ni una conversión.

La foto principal es ilustrativa. Puedes sustituirla por una foto del producto en `public/romero.webp`.

Para sumar otra landing, crea `app/nombre/page.js`. Se abrirá en `/nombre` y compartirá el diseño base de `app/layout.js`.

## Información legal y atención

El pie enlaza `/sobre-nosotros`, `/privacidad`, `/terminos`, `/entregas-y-devoluciones` y `/atencion`. Cuando estén confirmados para publicarse, usa `ROMERO_LEGAL_NAME`, `ROMERO_LEGAL_NIT`, `ROMERO_LEGAL_ADDRESS` y `ROMERO_LEGAL_EMAIL` para mostrar los datos del titular. Los pedidos nuevos guardan la aceptación y la versión de los documentos. Si cambias sustancialmente los documentos, actualiza su fecha y `policyVersion` en `app/lib/legal.js`.

`/atencion` guarda la solicitud en Supabase y devuelve un radicado con fecha, hora y estado. En `/gestion`, el vendedor revisa las solicitudes abiertas, contacta a la persona por el medio indicado y actualiza el estado. La consulta pública por radicado solo muestra la fecha y el estado.

## Manual de cuidados

La sección `#cuidados` reúne seis capítulos, una consulta de riego según el estado de la tierra y una lista para la primera semana guardada en el navegador. Los textos y las fuentes viven en `app/romero-guide/content.js`.

## Pedidos y acceso de vendedores

Las migraciones en `supabase/migrations` crean las tablas privadas de pedidos, conversiones y límites de solicitudes. Usa las variables de `.env.example`. Copia `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (del tipo `sb_secret_…`) y `SUPABASE_PUBLISHABLE_KEY` desde el proyecto. En **Authentication → Users** de Supabase, crea cada cuenta de vendedor con su propio correo y contraseña. Copia sus UUID en `ROMERO_SELLER_IDS` y sus correos en `ROMERO_SELLER_EMAILS`, separados por comas. En Supabase Auth → URL Configuration, agrega `https://venta-plantas.vercel.app/auth/callback` a Redirect URLs para los enlaces de recuperación. Guarda las variables en `.env.local` o en Vercel y vuelve a desplegar tras cambiarlas.

El comprador revisa la cantidad y el costo del domicilio antes de continuar como invitado. Indica nombre, celular colombiano de diez dígitos, barrio y dirección en Montería, y elige transferencia o efectivo contra entrega. El sitio calcula el total y guarda el pedido en Supabase. El navegador conserva el código, la cantidad, el total y la forma de pago del último pedido. El comprador puede compartir el código por WhatsApp y consultar la confirmación. La dirección está disponible en el panel de vendedores. Los límites de pedidos usan hashes de IP y teléfono. Los intentos de acceso de vendedores tienen límites por IP y correo. En Vercel se lee la IP de la cabecera que genera la plataforma y durante el desarrollo local los intentos comparten un límite.

## Ventas y leads calificados

En Meta, configura el ID del píxel y un token de Conversions API. El servidor utiliza el mismo ID para enviar conversiones salvo que configures `META_DATASET_ID` por separado. El píxel registra `PageView` únicamente tras activar la medición en el pie de la landing.

El comprador puede consultar el pago en `/pedidos/confirmacion`. Si el vendedor lo confirmó y Meta recibió la conversión del servidor, la página también manda `Purchase` con el mismo `eventID`, durante las primeras 24 horas después del envío y solo si la medición está activada y el píxel comparte el mismo conjunto de datos. Para validar el recorrido en Meta, crea un pedido de prueba, confirma el pago como vendedor y consulta el código en esa página.

Para verificar solo la conexión del servidor, abre **Probar eventos** en Meta y, en `/gestion`, abre **Probar conexión con Meta**. Pega el código `TEST…` y autoriza el uso de tu correo de vendedor en forma de hash. La API recibe el código como parámetro de nivel superior junto con un evento `RomeroConnectionTest`. Las conversiones de pedidos usan su flujo habitual.

En `/gestion`, inicia sesión y busca el código compartido por el comprador o abre un pedido reciente. Registra un lead cuando hayas conversado con el cliente, confirmado su intención de compra y posibilidad de entrega en Montería, y obtenido su autorización para compartir datos de medición. Confirma una compra después de verificar el pago completo. Para transferencias se pide la referencia y para efectivo se usa el código del pedido. Las compras sin autorización quedan en Supabase. El clic en WhatsApp queda fuera de los eventos enviados a Meta.

Cada número calificado se guarda una sola vez como lead. Un pedido admite una sola compra y solo una compra puede usar cada referencia de pago. Los registros nuevos guardan el identificador del vendedor. Si el panel indica que el envío a Meta quedó pendiente, repite el mismo formulario tras un minuto con los mismos datos. Los envíos se intentan durante los primeros siete días tras el registro.
