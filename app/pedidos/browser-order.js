export const orderStorageKey = 'romero-last-order';
export const draftStorageKey = 'romero-order-draft';

export function savedOrder() {
  try { return localStorage.getItem(orderStorageKey) ?? ''; } catch { return ''; }
}
