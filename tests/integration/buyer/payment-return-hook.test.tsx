import { usePaymentStatus } from '@/modules/payment/hooks/use-payment-status';
import type { QueryClient } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import {
  createQueryWrapper,
  createTestQueryClient,
} from '../../_helpers/test-utils';

const auth = vi.hoisted(() => ({ userId: 'buyer-1', status: 'authenticated' }));
const find = vi.hoisted(() => vi.fn());
const reconcileHook = vi.hoisted(() => vi.fn());
const reconcilePayment = vi.hoisted(() => vi.fn());
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: { user: { id: auth.userId } },
    status: auth.status,
  }),
}));
vi.mock('@/shared/api/query-generated/payments/payments', () => ({
  usePaymentControllerFind: find,
  usePaymentControllerReconcile: reconcileHook,
  paymentControllerReconcile: reconcilePayment,
}));
let client: QueryClient;
beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  auth.userId = 'buyer-1';
  auth.status = 'authenticated';
  client = createTestQueryClient();
  find.mockReturnValue({ data: undefined, refetch: vi.fn() });
  reconcileHook.mockReturnValue({ mutate: vi.fn() });
});
function mount(
  paymentId = '11111111-1111-4111-8111-111111111111',
  cancellationReturn = false,
) {
  return renderHook(() => usePaymentStatus(paymentId, cancellationReturn), {
    wrapper: createQueryWrapper(client),
  });
}
it('reconciles on the cancellation return while regular returns keep the status-only query', async () => {
  const id = '11111111-1111-4111-8111-111111111111';
  const regular = mount(id);
  expect(find.mock.lastCall?.[1].query.queryFn).toBeUndefined();
  regular.unmount();
  mount(id, true);
  const signal = new AbortController().signal;
  await find.mock.lastCall?.[1].query.queryFn({ signal });
  expect(reconcilePayment).toHaveBeenCalledWith(id, undefined, signal);
});
it('does not request payment status with a provider link id instead of an internal UUID', () => {
  mount('2e4acf1083304877bf1a8c108b30cccd');
  expect(find.mock.lastCall?.[1].query.enabled).toBe(false);
  expect(find.mock.lastCall?.[0]).toBe('');
});
it('scopes payment query to account and disables it without authentication', () => {
  const hook = mount();
  expect(find.mock.calls[0][1].query.queryKey).toEqual([
    'payment-status',
    'buyer-1',
    '11111111-1111-4111-8111-111111111111',
  ]);
  auth.status = 'unauthenticated';
  hook.rerender();
  expect(find.mock.lastCall?.[1].query.enabled).toBe(false);
  expect(hook.result.current.payment).toBeUndefined();
});
it('bounds pending polling at 24 checks, five seconds apart', () => {
  mount();
  const interval = find.mock.calls[0][1].query.refetchInterval;
  expect(
    interval({
      state: {
        data: { data: { state: 'PENDING' } },
        dataUpdateCount: 1,
        errorUpdateCount: 0,
      },
    }),
  ).toBe(5000);
  expect(
    interval({
      state: {
        data: { data: { state: 'PENDING' } },
        dataUpdateCount: 24,
        errorUpdateCount: 0,
      },
    }),
  ).toBe(false);
  expect(
    interval({
      state: {
        data: { data: { state: 'PAID' } },
        dataUpdateCount: 1,
        errorUpdateCount: 0,
      },
    }),
  ).toBe(false);
});
it('invalidates buyer orders, cart, checkout and balances on verified paid', async () => {
  sessionStorage.setItem('activeCheckoutId', 'chk-1');
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  find.mockReturnValue({
    data: {
      data: {
        id: '11111111-1111-4111-8111-111111111111',
        state: 'PAID',
        checkoutId: 'chk-1',
      },
    },
    refetch: vi.fn(),
  });
  mount();
  await waitFor(() =>
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['buyer-orders', 'buyer-1'],
    }),
  );
  expect(invalidate).toHaveBeenCalledWith({
    queryKey: ['/api/cart', 'buyer-1'],
  });
  expect(invalidate).toHaveBeenCalledWith({
    queryKey: ['/api/checkouts', 'chk-1', 'buyer-1'],
  });
  expect(invalidate).toHaveBeenCalledWith({
    queryKey: ['coins', 'balance', 'buyer-1'],
  });
  expect(sessionStorage.getItem('activeCheckoutId')).toBeNull();
});

it.each([
  ['PAID', 'new-checkout'],
  ['FAILED', 'chk-1'],
  ['PENDING', 'chk-1'],
])(
  'preserves the active reservation when a %s response does not complete it',
  (state, activeId) => {
    sessionStorage.setItem('activeCheckoutId', activeId);
    find.mockReturnValue({
      data: { data: { state, checkoutId: 'chk-1' } },
      refetch: vi.fn(),
    });
    mount();
    expect(sessionStorage.getItem('activeCheckoutId')).toBe(activeId);
  },
);
