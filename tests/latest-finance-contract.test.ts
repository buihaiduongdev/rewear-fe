import { shopFinanceApi } from '@/modules/shop-finance/shop-finance-api';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  request: vi.fn(),
}));
vi.mock('@/shared/api/axios-client', () => ({ axiosClient: mocks }));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: mocks.request }));
beforeEach(() => vi.clearAllMocks());
it('sends payout request without removed mode', () => {
  const input = { requestId: 'r', amount: 100, bankAccountId: 'b' };
  shopFinanceApi.requestPayout('s', input);
  expect(mocks.post).toHaveBeenCalledWith('/shops/s/finance/payouts', input);
});
