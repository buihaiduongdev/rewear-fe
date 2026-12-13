import { useSellerDashboard } from '@/features/seller-dashboard/hooks/use-seller-dashboard';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { useSearchParamsMock, useSessionMock, findMineMock, shopId } =
  vi.hoisted(() => ({
    useSearchParamsMock: vi.fn(),
    useSessionMock: vi.fn(),
    findMineMock: vi.fn(),
    shopId: '98debdec-8a19-4565-a96c-3810b345a98a',
  }));

vi.mock('next/navigation', () => ({
  useSearchParams: useSearchParamsMock,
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
    useSearchParamsMock.mockReturnValue(new URLSearchParams());
    renderHook(() => useSellerDashboard());
    expect(findMineMock).toHaveBeenCalledWith(
      { page: 1, limit: 20 },
      expect.objectContaining({
        request: { headers: { 'X-Shop-Id': shopId } },
      }),
    );
  });

  it('defaults to the overview tab when no ?tab= query parameter is present', () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams());
    const { result } = renderHook(() => useSellerDashboard());
    expect(result.current.activeTab).toBe('overview');
  });

  it('respects explicit ?tab= query parameters such as products and orders', () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams('tab=products'));
    const productsHook = renderHook(() => useSellerDashboard());
    expect(productsHook.result.current.activeTab).toBe('products');

    useSearchParamsMock.mockReturnValue(new URLSearchParams('tab=orders'));
    const ordersHook = renderHook(() => useSellerDashboard());
    expect(ordersHook.result.current.activeTab).toBe('orders');
  });

  it('falls back to overview when ?tab= is unrecognized', () => {
    useSearchParamsMock.mockReturnValue(new URLSearchParams('tab=unknown'));
    const { result } = renderHook(() => useSellerDashboard());
    expect(result.current.activeTab).toBe('overview');
  });
});
