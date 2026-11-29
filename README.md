# ventaPlantas

Romero de Patio es una landing de plantas de romero en Montería, creada con Next.js y React.

## Desarrollo local

Ejecuta `npm install` y luego `npm run dev`. Abre http://localhost:3000. Ejecuta `npm run build` para comprobar la compilación de producción.

## Pedidos y despliegue

Importa el repositorio en Vercel como proyecto de Next.js. Configura `WHATSAPP_NUMBER` con el número colombiano del negocio en formato internacional, comenzando por `57` y seguido de los diez dígitos, sin espacios ni signo de suma. Para probarlo localmente, define la variable en `.env.local`. En Vercel, vuelve a desplegar después de cambiarla.

Mientras la variable está vacía, la página muestra un aviso en la sección de pedidos. La foto principal es ilustrativa. Puedes sustituirla por una foto del producto en `public/romero.webp`.

Para sumar otra landing, crea `app/nombre/page.js`. Se abrirá en `/nombre` y compartirá el diseño base de `app/layout.js`.

## Ventas y leads calificados

La migración en `supabase/migrations` crea la tabla privada `romero_conversions`. Para desplegar, usa los nombres de variables de `.env.example`. Copia una clave de Supabase del tipo `sb_secret_…` desde el proyecto y genera una clave aleatoria para el acceso de vendedor (por ejemplo, con `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`). Guarda las claves en `.env.local` o en Vercel y vuelve a desplegar cuando cambies las variables.

En Meta, configura el ID del píxel y un token de Conversions API. El servidor utiliza el mismo ID para enviar conversiones salvo que configures `META_DATASET_ID` por separado. El píxel registra `PageView` únicamente tras activar la medición en el pie de la landing.

En `/gestion`, registra un lead cuando hayas conversado con el cliente, confirmado su intención de compra y posibilidad de entrega en Montería, y obtenido su autorización para compartir datos de medición. Registra una compra tras verificar el pago, con la referencia y el importe real. Las compras sin autorización quedan en Supabase. El clic en WhatsApp queda fuera de los eventos enviados a Meta.

Cada número calificado se guarda una sola vez como lead y cada referencia de pago una sola vez como compra. Si el panel indica que el envío a Meta quedó pendiente, repite el mismo formulario tras un minuto con los mismos datos. Los envíos se intentan durante los primeros siete días tras el registro.
