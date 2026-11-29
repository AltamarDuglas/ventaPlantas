import PaymentStatus from './payment-status';
import SiteFooter from '../../components/site-footer';

export const metadata = {
  title: 'Estado del pedido | Romero de Patio',
  robots: { index: false, follow: false },
};

export default function Confirmation() {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  return <><PaymentStatus pixel={/^\d+$/.test(pixel ?? '') ? pixel : null} /><SiteFooter /></>;
}
