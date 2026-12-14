import { getApiErrorMessage } from '@/shared/api/api-error';
import { isAxiosError } from 'axios';

export function getGhnConnectionFailure(error: unknown) {
  const message = getApiErrorMessage(error);
  const status = isAxiosError(error) ? error.response?.status : undefined;

  if (status === 409 && message === 'A matching GHN shop already exists') {
    return {
      message:
        'A matching GHN shop already exists. Contact an administrator to check the shop before connecting.',
      retryUnknown: false,
    };
  }
  if (status === 503 && message === 'GHN shop list is unavailable') {
    return {
      message:
        'GHN shop list could not be checked. Try again later or contact an administrator if the problem persists.',
      retryUnknown: false,
    };
  }
  if (status === 503 && message === 'GHN connection result is unknown') {
    return {
      message:
        'GHN did not confirm the connection. Try connecting again. The server checks for an existing GHN shop first.',
      retryUnknown: true,
    };
  }
  return { message, retryUnknown: false };
}
