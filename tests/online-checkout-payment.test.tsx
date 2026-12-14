import type { ReactNode } from 'react';

import { useOnlineCheckoutPayment } from '@/features/checkout/hooks/use-online-checkout-payment';
import {
  readPendingPaymentRequest,
  savePaymentSession,
} from '@/modules/payment/payment-session';
import {
  QueryClient,
  QueryClientProvider,
  type UseQueryOptions,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  momo: vi.fn(),
  payos: vi.fn(),
  redirect: vi.fn(),
  find: vi.fn(),
  reconcile: vi.fn(),
  push: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: api.push }) }));
vi.mock('@/modules/payment/payment-session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/payment/payment-session')>()),
  redirectToExternalUrl: api.redirect,
}));
vi.mock('@/shared/api/query-generated/payments/payments', () => ({
  paymentControllerCreate: api.momo,
  paymentControllerFind: api.find,
  paymentControllerReconcile: api.reconcile,
}));

const payment = (overrides: Record<string, unknown> = {}) => ({
  data: {
    id: 'payment-1',
    checkoutId: 'checkout-1',
    amount: 225000,
    state: 'PENDING',
    payUrl: 'https://test-payment.momo.vn/pay/1',
    paidAt: null,
    refunds: [],
    ...overrides,
  },
});
const params = {
  userId: 'buyer-1',
  authenticated: true,
  checkoutId: 'checkout-1',
  expectedTotal: 225000,
  canCreate: true,
};
function setup(options = params) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return {
    client,
    ...renderHook((props) => useOnlineCheckoutPayment(props), {
      initialProps: options,
      wrapper,
    }),
  };
}

describe('online checkout payment recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    api.momo.mockResolvedValue(payment());
    api.find.mockResolvedValue(payment());
  });

  it('ignores concurrent submissions before React has rendered the busy state', async () => {
    let resolve!: (value: ReturnType<typeof payment>) => void;
    api.momo.mockReturnValueOnce(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { result } = setup();
    let first!: Promise<void>;
    act(() => {
      first = result.current.submit('MOMO');
      void result.current.submit('PAYOS');
    });
    expect(api.momo).toHaveBeenCalledTimes(1);
    expect(api.payos).not.toHaveBeenCalled();
    await act(async () => {
      resolve(payment());
      await first;
    });
  });

  it('replays the same provider and request after a lost response and remount', async () => {
    api.momo.mockRejectedValueOnce(new Error('Network response lost'));
    const first = setup();
    await act(() => first.result.current.submit('MOMO'));
    const requestId = api.momo.mock.calls[0][1].requestId;
    expect(first.result.current.locked).toBe(true);
    expect(readPendingPaymentRequest('buyer-1', 'checkout-1')?.provider).toBe(
      'MOMO',
    );
    first.unmount();
    const second = setup({ ...params, canCreate: false });
    await act(() => second.result.current.submit('PAYOS'));
    expect(api.momo).toHaveBeenCalledTimes(2);
    expect(api.momo.mock.calls[1][1].requestId).toBe(requestId);
    expect(api.redirect).toHaveBeenCalledTimes(1);
  });

  it('uses one stable replacement request after a definitively failed payment', async () => {
    api.momo.mockResolvedValueOnce(payment({ state: 'FAILED', payUrl: null }));
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    const original = api.momo.mock.calls[0][1].requestId;
    api.momo.mockRejectedValueOnce(new Error('Lost retry response'));
    await act(() => result.current.submit('MOMO'));
    const retry = api.momo.mock.calls[1][1].requestId;
    expect(retry).not.toBe(original);
    await act(() => result.current.submit('PAYOS'));
    expect(api.momo.mock.calls[2][1].requestId).toBe(retry);
    expect(api.payos).not.toHaveBeenCalled();
  });

  it('keeps a created attempt in memory when context persistence fails', async () => {
    const original = Storage.prototype.setItem;
    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(function (this: Storage, key, value) {
        if (key.includes('payment-session'))
          throw new Error('Storage write failed');
        original.call(this, key, value);
      });
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    expect(api.redirect).not.toHaveBeenCalled();
    expect(result.current.locked).toBe(true);
    spy.mockRestore();
    await act(() => result.current.submit('PAYOS'));
    expect(api.momo).toHaveBeenCalledTimes(1);
    expect(api.payos).not.toHaveBeenCalled();
    expect(api.redirect).toHaveBeenCalledTimes(1);
    expect(readPendingPaymentRequest('buyer-1', 'checkout-1')).toBeNull();
  });

  it('reviews a changed amount before resuming the same attempt', async () => {
    api.momo.mockResolvedValueOnce(payment({ amount: 230000 }));
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    expect(api.redirect).not.toHaveBeenCalled();
    expect(result.current.actionLabel).toContain('230.000');
    await act(() => result.current.submit('MOMO'));
    expect(api.momo).toHaveBeenCalledTimes(1);
    expect(api.redirect).toHaveBeenCalledTimes(1);
  });

  it('checks UNKNOWN without starting another payment', async () => {
    api.momo.mockResolvedValueOnce(payment({ state: 'UNKNOWN', payUrl: null }));
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    await act(() => result.current.submit('PAYOS'));
    expect(api.momo).toHaveBeenCalledTimes(1);
    expect(api.payos).not.toHaveBeenCalled();
    expect(api.redirect).not.toHaveBeenCalled();
    expect(api.push).toHaveBeenCalledWith(
      '/payment-result?paymentId=payment-1',
    );
  });

  it('checks PayOS after an explicit cancellation without reopening its previous QR', async () => {
    savePaymentSession('buyer-1', {
      paymentId: 'payment-1',
      checkoutId: 'checkout-1',
      provider: 'PAYOS',
      amount: 225000,
      verifyBeforeResume: true,
    });
    api.reconcile.mockResolvedValue(payment({ state: 'FAILED', payUrl: null }));
    const { result } = setup();
    await waitFor(() => expect(result.current.canSubmit).toBe(true));
    expect(result.current.actionLabel).toBe('Check payment status');
    await act(() => result.current.submit('PAYOS'));
    expect(api.reconcile).toHaveBeenCalledWith('payment-1');
    expect(api.redirect).not.toHaveBeenCalled();
    expect(api.payos).not.toHaveBeenCalled();
    expect(result.current.locked).toBe(false);
  });

  it('keeps the existing attempt locked while PayOS has not confirmed cancellation', async () => {
    savePaymentSession('buyer-1', {
      paymentId: 'payment-1',
      checkoutId: 'checkout-1',
      provider: 'PAYOS',
      amount: 225000,
      verifyBeforeResume: true,
    });
    api.reconcile.mockResolvedValue(payment());
    const { result } = setup();
    await waitFor(() => expect(result.current.canSubmit).toBe(true));
    await act(() => result.current.submit('PAYOS'));
    expect(result.current.locked).toBe(true);
    expect(result.current.actionLabel).toBe('Check payment status');
    expect(api.redirect).not.toHaveBeenCalled();
    expect(api.payos).not.toHaveBeenCalled();
  });

  it('does not create when the reservation or quote is no longer valid', async () => {
    const { result } = setup({ ...params, canCreate: false });
    await act(() => result.current.submit('MOMO'));
    expect(api.momo).not.toHaveBeenCalled();
  });

  it('does not expose an existing attempt to another account', async () => {
    savePaymentSession('buyer-1', {
      paymentId: 'old-payment',
      checkoutId: 'checkout-1',
      provider: 'MOMO',
      amount: 225000,
    });
    const { result, rerender } = setup();
    await waitFor(() => expect(api.find).toHaveBeenCalled());
    rerender({ ...params, userId: 'buyer-2' });
    expect(result.current.locked).toBe(false);
    expect(result.current.hasExisting).toBe(false);
  });

  it('does not redirect a different account when an older create request finishes', async () => {
    let resolve!: (value: ReturnType<typeof payment>) => void;
    api.momo.mockReturnValueOnce(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { result, rerender } = setup();
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.submit('MOMO');
    });
    rerender({ ...params, userId: 'buyer-2' });
    await act(async () => {
      resolve(payment());
      await pending;
    });
    expect(api.redirect).not.toHaveBeenCalled();
    expect(api.push).not.toHaveBeenCalled();
  });

  it('unlocks a definitively rejected first request so another payment method can be chosen', async () => {
    api.momo.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 409,
        data: { message: 'Checkout total is outside MoMo limits' },
      },
    });
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    expect(result.current.locked).toBe(false);
    expect(readPendingPaymentRequest('buyer-1', 'checkout-1')).toBeNull();
  });

  it('allows choosing another method when the backend explicitly reports a disabled gateway', async () => {
    api.momo.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 503, data: { message: 'MoMo gateway is disabled' } },
    });
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    expect(result.current.locked).toBe(false);
  });

  it('keeps an earlier lost request locked even if a replay is rejected', async () => {
    api.momo.mockRejectedValueOnce(new Error('Response lost'));
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    api.momo.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 403, data: { message: 'Access denied' } },
    });
    await act(() => result.current.submit('PAYOS'));
    expect(result.current.locked).toBe(true);
    expect(api.payos).not.toHaveBeenCalled();
  });

  it('does not dismiss an ambiguous server failure', async () => {
    api.momo.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 503, data: { message: 'Upstream timeout' } },
    });
    const { result } = setup();
    await act(() => result.current.submit('MOMO'));
    expect(result.current.locked).toBe(true);
  });

  it('stops automatic checkout polling after a network error retains cached PENDING data', async () => {
    const { result, client } = setup();
    await act(() => result.current.submit('MOMO'));
    api.find.mockRejectedValue(new Error('Network unavailable'));
    await act(() =>
      client.refetchQueries({
        queryKey: ['payment-status', 'buyer-1', 'payment-1'],
      }),
    );
    const query = client
      .getQueryCache()
      .find({ queryKey: ['payment-status', 'buyer-1', 'payment-1'] })!;
    expect(query.state.error).toBeTruthy();
    const interval = (query.options as UseQueryOptions).refetchInterval;
    expect(typeof interval === 'function' ? interval(query) : interval).toBe(
      false,
    );
  });
});
