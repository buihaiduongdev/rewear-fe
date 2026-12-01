import { SaveToWishlistButton } from '@/modules/wishlist/components/SaveToWishlistButton';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

const request = vi.hoisted(() => vi.fn());

vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: request }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/products/product-1',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'buyer' } },
  }),
}));

it('refreshes the saved state after empty add and remove responses', async () => {
  let saved = false;
  request.mockImplementation(async ({ method }) => {
    if (method === 'PUT' || method === 'DELETE') {
      saved = method === 'PUT';
      return undefined;
    }
    return { data: { items: saved ? [{ productId: 'product-1' }] : [] } };
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <SaveToWishlistButton productId="product-1" />
    </QueryClientProvider>,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Save for later' }));
  fireEvent.click(
    await screen.findByRole('button', { name: 'Saved for later' }),
  );
  expect(
    await screen.findByRole('button', { name: 'Save for later' }),
  ).toBeEnabled();
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({
      method: 'PUT',
      url: '/api/wishlist/items/product-1',
    }),
    undefined,
  );
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({
      method: 'DELETE',
      url: '/api/wishlist/items/product-1',
    }),
    undefined,
  );
});
