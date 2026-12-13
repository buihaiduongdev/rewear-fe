import { paymentControllerListRefunds } from '@/shared/api/generated/payments/payments';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { orvalRequest } = vi.hoisted(() => ({ orvalRequest: vi.fn() }));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest }));

describe('payment refund history API', () => {
  beforeEach(() => orvalRequest.mockReset());

  it('reads posted wallet refund history with the selected status and abort signal', async () => {
    const signal = new AbortController().signal;
    const refund = {
      paymentId: '22222222-2222-4222-8222-222222222222',
      checkoutId: '33333333-3333-4333-8333-333333333333',
      provider: 'PAYOS',
      providerTransId: 'bank-transaction-1',
      amount: 120000,
      state: 'COMPLETED',
      createdAt: '2026-11-29T01:00:00Z',
    };
    orvalRequest.mockResolvedValue({ data: { refunds: [refund] } });
    await expect(
      paymentControllerListRefunds({ state: 'COMPLETED' }, { signal }),
    ).resolves.toEqual({ data: { refunds: [refund] } });
    expect(orvalRequest).toHaveBeenCalledWith(
      {
        url: '/api/admin/payments/refunds',
        method: 'GET',
        params: { state: 'COMPLETED' },
      },
      { signal },
    );
  });

  it('accepts an empty history when no filter is passed', async () => {
    orvalRequest.mockResolvedValueOnce({ data: { refunds: [] } });
    await expect(paymentControllerListRefunds()).resolves.toEqual({
      data: { refunds: [] },
    });
  });
});
