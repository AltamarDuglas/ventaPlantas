import PaymentStatus from './payment-status';

export const metadata = {
  title: 'Estado del pedido | Romero de Patio',
  robots: { index: false, follow: false },
};

export default function Confirmation() {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  return <PaymentStatus pixel={/^\d+$/.test(pixel ?? '') ? pixel : null} />;
}
