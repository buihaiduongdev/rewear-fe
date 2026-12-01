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

it('preserves real membership request failures', async () => {
  const error = { isAxiosError: true, response: { status: 503 } };
  request.mockRejectedValueOnce(error);
  const { result } = renderMembership();
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(result.current.error).toBe(error);
});
