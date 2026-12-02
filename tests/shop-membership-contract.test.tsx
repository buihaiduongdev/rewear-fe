import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

const request = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: request }));

function renderMembership() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderHook(() => useShopMemberships(true, 'account-1'), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
}

it('treats a missing membership as an empty result', async () => {
  request.mockRejectedValueOnce({
    isAxiosError: true,
    response: { status: 404 },
  });
  const { result } = renderMembership();
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data).toBeNull();
});

it('keeps the active owner selected on the backend that still returns a list', async () => {
  request.mockResolvedValueOnce({
    data: [
      { shopId: 'staff-shop', memberRole: 'STAFF', status: 'ACTIVE' },
      { shopId: 'inactive-shop', memberRole: 'OWNER', status: 'INACTIVE' },
      {
        shopId: 'owner-shop',
        memberRole: 'OWNER',
        status: 'ACTIVE',
        joinedAt: '2026-01-01T00:00:00Z',
      },
    ],
  });
  const { result } = renderMembership();
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.data).toMatchObject({
    shopId: 'owner-shop',
    createdAt: '2026-01-01T00:00:00Z',
  });
});

it('keeps the new single-membership response intact', async () => {
  const data = {
    shopId: 'new-shop',
    memberRole: 'STAFF',
    createdAt: '2026-01-01T00:00:00Z',
  };
  request.mockResolvedValueOnce({ data });
  const { result } = renderMembership();
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.data).toEqual(data);
});

it('preserves real membership request failures', async () => {
  const error = { isAxiosError: true, response: { status: 503 } };
  request.mockRejectedValueOnce(error);
  const { result } = renderMembership();
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toBe(error);
});
