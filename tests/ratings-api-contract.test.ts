import { fetchPublicShopRatings } from '@/features/shop-storefront/api/shop-storefront';
import { ratingsApi } from '@/modules/ratings/ratings-api';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ get: vi.fn(), request: vi.fn() }));
vi.mock('@/shared/api/axios-client', () => ({ axiosClient: mocks }));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: mocks.request }));
beforeEach(() => vi.clearAllMocks());

it('requests public reviews using the strict unified backend query', () => {
  ratingsApi.getShopRatings('shop-1', 2);
  expect(mocks.get).toHaveBeenCalledWith('/ratings/shops/shop-1', { params: { offset: 2 } });
});

it('requests storefront reviews without the removed mode filter', () => {
  fetchPublicShopRatings('shop-1');
  expect(mocks.request).toHaveBeenCalledWith(expect.objectContaining({ url: '/api/ratings/shops/shop-1', params: { offset: 0 } }));
});
