import { isAxiosError } from 'axios';

export const activeCheckoutQueryKey = (userId?: string) =>
  ['/api/checkouts/active', userId] as const;

export function getCheckoutRequest(
  userId: string | undefined,
  addressId: string,
  productIds: string[],
) {
  const key = `rewear.checkout.request:${userId}:${addressId}:${productIds.join(',')}`;
  const requestId = window.sessionStorage.getItem(key) ?? crypto.randomUUID();
  window.sessionStorage.setItem(key, requestId);
  return { key, data: { requestId, addressId, productIds } };
}

export function resumeCheckoutFromConflict(error: unknown): string | null {
  if (!isAxiosError<{ code?: string; checkoutId?: string }>(error)) return null;
  const response = error.response;
  const checkoutId = response?.data?.checkoutId;
  if (
    response?.status !== 409 ||
    response.data?.code !== 'ACTIVE_CHECKOUT_EXISTS' ||
    typeof checkoutId !== 'string' ||
    !checkoutId
  )
    return null;
  return `/checkout?id=${encodeURIComponent(checkoutId)}`;
}
