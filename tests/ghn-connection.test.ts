import { getGhnConnectionFailure } from '@/features/seller/pickup/utils/ghn-connection-failure';
import { expect, it } from 'vitest';

it.each([
  [409, 'A matching GHN shop already exists', 'already exists', false],
  [503, 'GHN shop list is unavailable', 'shop list', false],
  [503, 'GHN connection result is unknown', 'Try connecting again', true],
] as const)('handles GHN HTTP %s %s', (status, message, copy, retryUnknown) => {
  expect(
    getGhnConnectionFailure({
      isAxiosError: true,
      response: { status, data: { message } },
    }),
  ).toEqual({
    message: expect.stringContaining(copy),
    retryUnknown,
  });
});
