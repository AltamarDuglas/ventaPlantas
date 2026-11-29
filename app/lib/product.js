export const plantPrice = 15000;
export const deliveryPrice = 3000;
export const maxQuantity = 20;
export const paymentMethods = {
  cash: { label: 'Efectivo contra entrega', detail: 'Pagas al recibir tus macetas.' },
  transfer: { label: 'Transferencia', detail: 'Coordinamos los datos de pago por WhatsApp.' },
};
export const orderTokenPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function orderTotal(quantity) {
  return quantity * plantPrice + deliveryPrice;
}

export function formatCop(amount) {
  return `$${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} COP`;
}

export function sellerWhatsApp() {
  const configured = process.env.WHATSAPP_NUMBER?.trim();
  return /^57\d{10}$/.test(configured ?? '') ? configured : '573235189860';
}
