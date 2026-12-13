import { adminPaymentRefundApi } from '@/modules/payment/admin-refunds-api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/shared/api/axios-client', () => ({ axiosClient: { get } }));

describe('payment refund history API', () => {
  beforeEach(() => get.mockReset());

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
    get.mockResolvedValue({ data: { refunds: [refund] } });
    await expect(
      adminPaymentRefundApi.list('COMPLETED', signal),
    ).resolves.toEqual({ data: { refunds: [refund] } });
    expect(get).toHaveBeenCalledWith('/admin/payments/refunds', {
      params: { state: 'COMPLETED' },
      signal,
    });
  });

  it('accepts an empty history and rejects an invalid envelope', async () => {
    get
      .mockResolvedValueOnce({ data: { refunds: [] } })
      .mockResolvedValueOnce({ data: { refunds: null } });
    await expect(adminPaymentRefundApi.list()).resolves.toEqual({
      data: { refunds: [] },
    });
    await expect(adminPaymentRefundApi.list()).rejects.toThrow();
  });
});
