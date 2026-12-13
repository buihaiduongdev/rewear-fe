import { shopFinanceControllerRequestPayout } from '@/shared/api/generated/shop-finance/shop-finance';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  request: vi.fn(),
}));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: mocks.request }));
beforeEach(() => vi.clearAllMocks());
it('sends payout request without removed mode', () => {
  const input = { requestId: 'r', amount: 100, bankAccountId: 'b' };
  shopFinanceControllerRequestPayout('s', input);
  expect(mocks.request).toHaveBeenCalledWith(
    {
      url: '/api/shops/s/finance/payouts',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      data: input,
    },
    undefined,
  );
});
