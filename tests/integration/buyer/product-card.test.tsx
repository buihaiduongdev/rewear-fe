import { ProductCard } from '@/features/home/components/ProductCard';
import { cartQueryKey } from '@/modules/cart/hooks/use-cart';
import { shopMembershipsQueryKey } from '@/modules/shop/hooks/use-shop-memberships';
import type { Product } from '@/shared/utils/product';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createQueryWrapper,
  createTestQueryClient,
  renderWithQuery,
} from '../../_helpers/test-utils';

const { pushMock, sessionState, cartAddMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  sessionState: {
    status: 'authenticated' as 'authenticated' | 'unauthenticated',
    data: { user: { id: 'user-1', role: 'USER' } } as {
      user: { id: string; role: string };
    } | null,
  },
  cartAddMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
}));

vi.mock('next-auth/react', () => ({
  useSession: () => sessionState,
}));

vi.mock('@/shared/api/query-generated/cart/cart', async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import('@/shared/api/query-generated/cart/cart')
    >();
  return {
    ...actual,
    useCartControllerAdd: (options?: {
      mutation?: {
        onSuccess?: (res: unknown, vars: unknown, ctx: unknown) => void;
      };
    }) => ({
      isPending: false,
      mutate: (
        vars: unknown,
        callbacks?: { onSuccess?: (res: unknown) => void },
      ) => {
        Promise.resolve()
          .then(() => cartAddMock(vars))
          .then((res) => {
            options?.mutation?.onSuccess?.(res, vars, undefined);
            callbacks?.onSuccess?.(res);
          });
      },
    }),
  };
});

const mockProduct: Product = {
  id: 'prod-1',
  title: 'Vintage Leather Jacket',
  price: 550000,
  size: 'L',
  condition: 'EXCELLENT',
  coverUrl: 'https://example.com/jacket.jpg',
  shopId: 'shop-123',
  shop: {
    id: 'shop-123',
    name: 'hanoivintage',
    logoUrl: null,
  },
  categoryId: 'cat-1',
  category: { id: 'cat-1', name: 'Outerwear', slug: 'outerwear' },
  description: 'A genuine leather jacket',
  brand: 'Vintage Co',
  color: 'Brown',
  mediaCount: 1,
  status: 'ACTIVE',
  repairs: null,
  defects: [],
  measurements: {},
  shippingPackage: null,
  publishedAt: '2026-01-01T00:00:00Z',
  heldUntil: null,
  soldAt: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('ProductCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionState.status = 'authenticated';
    sessionState.data = { user: { id: 'user-1', role: 'USER' } };
  });

  it('renders product details and shop name', () => {
    renderWithQuery(<ProductCard product={mockProduct} onSelectShop={vi.fn()} />);

    expect(
      screen.getByRole('link', { name: 'View Vintage Leather Jacket' }),
    ).toHaveAttribute('href', '/products/prod-1');
    expect(screen.getByText('Vintage Leather Jacket')).toBeInTheDocument();
    expect(screen.getAllByText(/@hanoivintage/)).toHaveLength(2); // desktop & mobile
    expect(screen.getAllByText(/L · Very good/)).toHaveLength(2);
  });

  it('calls onSelectShop when clicking shop name and stops propagation', () => {
    const onSelectShop = vi.fn();
    renderWithQuery(
      <ProductCard product={mockProduct} onSelectShop={onSelectShop} />,
    );

    const shopButtons = screen.getAllByTitle('Filter by @hanoivintage');
    fireEvent.click(shopButtons[0]);

    expect(onSelectShop).toHaveBeenCalledWith('shop-123');
  });

  it('handles products without shop info gracefully', () => {
    const noShopProduct = {
      ...mockProduct,
      shop: undefined as unknown as Product['shop'],
    };
    renderWithQuery(<ProductCard product={noShopProduct} />);

    expect(screen.queryByText(/@/)).not.toBeInTheDocument();
    expect(screen.getAllByText(/L · Very good/)).toHaveLength(2);
  });

  it('uses shop initials when the server has no logo', () => {
    renderWithQuery(<ProductCard product={mockProduct} onSelectShop={vi.fn()} />);
    expect(screen.getAllByText('H')).toHaveLength(2);
  });

  it('renders shop logo if provided directly by server in product.shop.logoUrl', () => {
    const productWithLogo = {
      ...mockProduct,
      shop: {
        ...mockProduct.shop,
        logoUrl: 'https://cdn.example.com/logo.jpg',
      },
    };
    renderWithQuery(
      <ProductCard
        product={productWithLogo as unknown as Product}
        onSelectShop={vi.fn()}
      />,
    );
    expect(screen.getAllByAltText('hanoivintage')).toHaveLength(2);
  });

  it('adds product to cart on click without propagating to parent', async () => {
    cartAddMock.mockResolvedValue({
      data: {
        groups: [
          {
            shop: { id: 'shop-123', name: 'hanoivintage' },
            items: [{ productId: 'prod-1', availability: 'AVAILABLE' }],
          },
        ],
        summary: {
          itemCount: 1,
          availableItemCount: 1,
          totalPrice: 550000,
          currency: 'VND',
        },
      },
    });
    const parentClick = vi.fn();

    renderWithQuery(
      <div onClick={parentClick}>
        <ProductCard product={mockProduct} />
      </div>,
    );

    const addButton = screen.getByRole('button', { name: 'Add to cart' });
    fireEvent.click(addButton);

    expect(parentClick).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(cartAddMock).toHaveBeenCalledWith({ productId: 'prod-1' }),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'In cart' })).toBeDisabled(),
    );
  });

  it('saves item to guest cart in localStorage for unauthenticated users', () => {
    window.localStorage.clear();
    sessionState.status = 'unauthenticated';
    sessionState.data = null;

    renderWithQuery(<ProductCard product={mockProduct} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(pushMock).not.toHaveBeenCalled();
    expect(cartAddMock).not.toHaveBeenCalled();
    expect(JSON.parse(window.localStorage.getItem('rewear_guest_cart') ?? '[]')).toEqual([
      'prod-1',
    ]);
  });

  it('shows In cart disabled state from shared cart query cache', () => {
    const client = createTestQueryClient();
    client.setQueryData(cartQueryKey('user-1'), {
      data: {
        groups: [
          {
            shop: { id: 'shop-123', name: 'hanoivintage' },
            items: [{ productId: 'prod-1', availability: 'AVAILABLE' }],
          },
        ],
      },
    });

    render(<ProductCard product={mockProduct} />, {
      wrapper: createQueryWrapper(client),
    });

    const button = screen.getByRole('button', { name: 'In cart' });
    expect(button).toBeDisabled();
    expect(cartAddMock).not.toHaveBeenCalled();
  });

  it('hides Add to cart button for non-ACTIVE products or own-shop products', () => {
    const client = createTestQueryClient();
    const { rerender } = render(
      <ProductCard product={{ ...mockProduct, status: 'SOLD' }} />,
      { wrapper: createQueryWrapper(client) },
    );
    expect(
      screen.queryByRole('button', { name: 'Add to cart' }),
    ).not.toBeInTheDocument();

    client.setQueryData([...shopMembershipsQueryKey, 'user-1'], {
      data: { shopId: 'shop-123', memberRole: 'OWNER' },
    });
    rerender(<ProductCard product={mockProduct} />);
    expect(
      screen.queryByRole('button', { name: 'Add to cart' }),
    ).not.toBeInTheDocument();
  });
});
