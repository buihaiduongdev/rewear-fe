import { useSellerDashboard } from '@/features/seller/workspace/hooks/use-seller-dashboard';
import { renderHook } from '@testing-library/react';
import { withNuqsTestingAdapter } from 'nuqs/adapters/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { useSessionMock, findMineMock, shopId } = vi.hoisted(() => ({
  useSessionMock: vi.fn(),
  findMineMock: vi.fn(),
  shopId: '98debdec-8a19-4565-a96c-3810b345a98a',
}));

vi.mock('next-auth/react', () => ({
  useSession: useSessionMock,
}));

vi.mock('@/modules/shop/hooks/use-shop-memberships', () => ({
  useShopMemberships: () => ({
    isPending: false,
    isError: false,
    data: {
      data: {
        shopId,
        memberRole: 'OWNER',
        shop: { name: 'Hanoi Archive', logoUrl: null },
      },
    },
  }),
}));

vi.mock('@/shared/api/query-generated/products/products', () => ({
  useProductControllerFindMine: findMineMock,
}));

describe('useSellerDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findMineMock.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: { data: [], meta: { totalItems: 0 }, links: {} } },
    });
    useSessionMock.mockReturnValue({
      status: 'authenticated',
      data: { user: { id: 'seller-1', role: 'USER' } },
    });
  });

  it('queries seller listings with the selected shop UUID in the request header', () => {
    renderHook(() => useSellerDashboard(), {
      wrapper: withNuqsTestingAdapter({ hasMemory: true }),
    });
    expect(findMineMock).toHaveBeenCalledWith(
      { page: 1, limit: 20 },
      expect.objectContaining({
        request: { headers: { 'X-Shop-Id': shopId } },
      }),
    );
  });

  it('defaults to the overview tab when no ?tab= query parameter is present', () => {
    const { result } = renderHook(() => useSellerDashboard(), {
      wrapper: withNuqsTestingAdapter({ hasMemory: true }),
    });
    expect(result.current.activeTab).toBe('overview');
  });

  it('respects explicit ?tab= query parameters such as products and orders', () => {
    const productsHook = renderHook(() => useSellerDashboard(), {
      wrapper: withNuqsTestingAdapter({
        hasMemory: true,
        searchParams: '?tab=products',
      }),
    });
    expect(productsHook.result.current.activeTab).toBe('products');

    const ordersHook = renderHook(() => useSellerDashboard(), {
      wrapper: withNuqsTestingAdapter({
        hasMemory: true,
        searchParams: '?tab=orders',
      }),
    });
    expect(ordersHook.result.current.activeTab).toBe('orders');
  });

  it('falls back to overview when ?tab= is unrecognized', () => {
    const { result } = renderHook(() => useSellerDashboard(), {
      wrapper: withNuqsTestingAdapter({
        hasMemory: true,
        searchParams: '?tab=unknown',
      }),
    });
    expect(result.current.activeTab).toBe('overview');
  });
});
