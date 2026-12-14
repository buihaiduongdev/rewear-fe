import { SaveToWishlistButton } from '@/modules/wishlist/components/SaveToWishlistButton';
import { fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { renderWithQuery } from '../../_helpers/test-utils';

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
  renderWithQuery(<SaveToWishlistButton productId="product-1" />);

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
