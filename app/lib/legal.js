export const policyVersion = '2026-11-29';
export const consumerAuthority = 'https://sedeelectronica.sic.gov.co/temas/asuntos-jurisdiccionales/proteccion-del-consumidor';
export const consumerLaw = 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306';
export const ecommerceLaw = 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116';
export const privacyLaw = 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981';

export function sellerDisclosure() {
  return {
    name: process.env.ROMERO_LEGAL_NAME?.trim(),
    nit: process.env.ROMERO_LEGAL_NIT?.trim(),
    address: process.env.ROMERO_LEGAL_ADDRESS?.trim(),
    email: process.env.ROMERO_LEGAL_EMAIL?.trim(),
  };
}
