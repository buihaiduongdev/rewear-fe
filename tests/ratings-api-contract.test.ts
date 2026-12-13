import { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: mocks.request }));
beforeEach(() => vi.clearAllMocks());

it('requests public reviews using the strict unified backend query', () => {
  ratingsControllerShop('shop-1', { offset: 2 });
  expect(mocks.request).toHaveBeenCalledWith(
    expect.objectContaining({
      url: '/api/ratings/shops/shop-1',
      params: { offset: 2 },
    }),
    undefined,
  );
});
