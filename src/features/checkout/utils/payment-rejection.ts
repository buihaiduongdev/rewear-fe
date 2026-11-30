import { isAxiosError } from 'axios';

// These Nest responses reject create before a provider attempt is submitted.
// Only use this for the first response, never to dismiss an earlier lost request.
export function isDefinitivePaymentRejection(error: unknown): boolean {
  if (!isAxiosError<{ message?: string }>(error)) return false;
  const status = error.response?.status;
  if (status && [400, 403, 404, 409, 422].includes(status)) return true;
  const message = error.response?.data?.message;
  return (
    status === 503 &&
    (message === 'MoMo gateway is disabled' ||
      message === 'PayOS gateway is disabled')
  );
}
