import { CartPage } from '@/features/cart/components/CartPage';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  cart: vi.fn(),
  checkout: vi.fn(),
  save: vi.fn(),
  remove: vi.fn(),
  create: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'buyer' } },
  }),
}));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock('@/modules/cart/hooks/use-cart', () => ({
  useCart: mocks.cart,
  useRemoveCartItem: () => ({ mutate: mocks.remove }),
  cartQueryKey: () => [],
}));
vi.mock('@/modules/wishlist/hooks/use-wishlist', () => ({
  useAddToWishlist: () => ({ mutate: mocks.save }),
}));
vi.mock('@/shared/api/query-generated/checkout/checkout', () => ({
  useCheckoutControllerFind: mocks.checkout,
  useCheckoutControllerCreate: () => ({ mutate: mocks.create }),
}));
vi.mock('@/shared/api/query-generated/user-addresses/user-addresses', () => ({
  useUserAddressControllerFindAll: () => ({
    data: { data: [{ id: 'address-1', isDefault: true }] },
  }),
}));
vi.mock('@/modules/address', () => ({ DeliveryAddressModal: () => null }));
vi.mock('@/modules/cart/components/CartLink', () => ({ CartLink: () => null }));
vi.mock('@/shared/components/marketplace/MarketplaceHeader', () => ({
  MarketplaceHeader: () => null,
}));
vi.mock('@/shared/components/marketplace/MobileNavigation', () => ({
  MobileNavigation: () => null,
}));
vi.mock('@/shared/components/marketplace/ProductPhoto', () => ({
  ProductPhoto: () => null,
}));

describe('CartPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    mocks.checkout.mockReturnValue({});
    mocks.cart.mockReturnValue({
      data: {
        data: {
          summary: {
            itemCount: 1,
            availableItemCount: 0,
            totalPrice: 0,
            currency: 'VND',
          },
          groups: [
            {
              shop: { id: 'shop-1', name: 'Shop' },
              items: [
                {
                  productId: 'product-1',
                  availability: 'SOLD',
                  product: {
                    title: 'Coat',
                    price: 100000,
                    size: 'M',
                    color: 'Black',
                    condition: 'GOOD',
                  },
                },
              ],
            },
          ],
        },
      },
    });
  });
  it('excludes unavailable products from the total and disables checkout', () => {
    render(<CartPage />);
    const summary = screen.getByRole('complementary', { name: 'Cart summary' });
    expect(within(summary).getByText('Items Â· 0')).toBeInTheDocument();
    expect(within(summary).getByText(/0\s*â‚«/)).toBeInTheDocument();
    expect(
      within(summary).getByRole('button', { name: 'Continue to checkout' }),
    ).toBeDisabled();
  });
  it.each(['PAID', 'EXPIRED', 'CANCELLED'])(
    'clears a %s checkout saved in this tab',
    (status) => {
      sessionStorage.setItem('activeCheckoutId', 'old-checkout');
      mocks.checkout.mockReturnValue({
        data: { data: { id: 'old-checkout', status } },
      });
      render(<CartPage />);
      expect(
        screen.queryByRole('link', { name: 'Resume checkout' }),
      ).not.toBeInTheDocument();
      expect(sessionStorage.getItem('activeCheckoutId')).toBeNull();
    },
  );

  it('keeps the resume link for a held checkout', () => {
    sessionStorage.setItem('activeCheckoutId', 'held-checkout');
    mocks.checkout.mockReturnValue({
      data: { data: { id: 'held-checkout', status: 'HELD' } },
    });
    render(<CartPage />);
    expect(
      screen.getAllByRole('link', { name: 'Resume checkout' })[0],
    ).toHaveAttribute('href', '/checkout?id=held-checkout');
  });

  it('removes an item only after saving it to the wishlist succeeds', () => {
    render(<CartPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Save for later' }));
    expect(mocks.save).toHaveBeenCalledOnce();
    expect(mocks.remove).not.toHaveBeenCalled();
    mocks.save.mock.calls[0][1].onSuccess();
    expect(mocks.remove).toHaveBeenCalledWith({ productId: 'product-1' });
  });

  it('reserves only selected items and disables checkout when none are selected', () => {
    mocks.cart.mockReturnValue({
      data: {
        data: {
          summary: { itemCount: 2, availableItemCount: 2, totalPrice: 300000 },
          groups: [
            {
              shop: { id: 'shop-1', name: 'Shop' },
              items: [
                {
                  productId: 'coat',
                  availability: 'AVAILABLE',
                  product: { title: 'Coat', price: 100000 },
                },
                {
                  productId: 'dress',
                  availability: 'AVAILABLE',
                  product: { title: 'Dress', price: 200000 },
                },
              ],
            },
          ],
        },
      },
    });
    render(<CartPage />);
    const coat = screen.getByRole('checkbox', { name: 'Select Coat' });
    const dress = screen.getByRole('checkbox', { name: 'Select Dress' });
    const checkout = screen.getByRole('button', {
      name: 'Continue to checkout',
    });
    fireEvent.click(dress);
    fireEvent.click(coat);
    expect(checkout).toBeDisabled();
    fireEvent.click(coat);
    fireEvent.click(checkout);
    expect(mocks.create).toHaveBeenCalledWith(
      {
        data: {
          addressId: 'address-1',
          requestId: expect.any(String),
          productIds: ['coat'],
        },
      },
      expect.anything(),
    );
  });
});
