import Link from 'next/link';

import { ProductDetailsSection } from '@/features/product-detail/components/ProductDetailsSection';
import { ShopStorefrontPage } from '@/features/shop-storefront/components/ShopStorefrontPage';
import { ratingsControllerShop } from '@/shared/api/generated/shop-ratings/shop-ratings';
import type { ProductControllerFindOne200Data } from '@/shared/api/models';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithQuery } from '../../_helpers/test-utils';

const push = vi.hoisted(() => vi.fn());
const shopLogo = vi.hoisted(() => ({ url: null as string | null }));
const shopVerification = vi.hoisted(() => ({ approved: false }));
const followShopMock = vi.hoisted(() =>
  vi.fn().mockResolvedValue({
    statusCode: 200,
    message: 'OK',
    data: {
      shopId: 'shop-1',
      following: true,
      followedAt: '2026-06-01T00:00:00.000Z',
    },
  }),
);
const sessionState = vi.hoisted(() => ({
  status: 'authenticated' as 'authenticated' | 'unauthenticated',
  data: { user: { id: 'user-1', fullName: 'Buyer One' } } as {
    user: { id: string; fullName: string };
  } | null,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn(), prefetch: vi.fn() }),
}));

vi.mock('next-auth/react', () => ({
  useSession: () => sessionState,
  signOut: vi.fn(),
}));

vi.mock('@/modules/cart/components/CartLink', () => ({
  CartLink: () => <Link href="/cart">Cart</Link>,
}));

vi.mock('@/shared/api/query-generated/shops/shops', () => ({
  useShopControllerFindOne: () => ({
    isPending: false,
    isError: false,
    data: {
      data: {
        id: 'shop-1',
        name: 'Hanoi Archive',
        description: 'Curated Japanese and European secondhand menswear.',
        logoUrl: shopLogo.url,
        status: 'ACTIVE',
        ownerVerified: shopVerification.approved,
        createdAt: '2026-01-15T00:00:00.000Z',
        updatedAt: '2026-01-15T00:00:00.000Z',
      },
    },
  }),
}));

vi.mock('@/shared/api/query-generated/products/products', () => ({
  useProductControllerFindAll: () => ({
    isPending: false,
    isFetching: false,
    isError: false,
    data: {
      data: {
        data: [
          {
            id: 'prod-1',
            shopId: 'shop-1',
            title: 'Lemaire wool overcoat',
            price: 1200000,
            size: 'M',
            condition: 'EXCELLENT',
            coverUrl: null,
            shop: { id: 'shop-1', name: 'Hanoi Archive' },
          },
        ],
        meta: { totalItems: 1, totalPages: 1 },
      },
    },
    refetch: vi.fn(),
  }),
}));

vi.mock('@/shared/api/generated/shops/shops', () => ({
  shopControllerFollowState: vi.fn().mockResolvedValue({
    data: { shopId: 'shop-1', following: false, followedAt: null },
  }),
  shopControllerFollow: followShopMock,
  shopControllerUnfollow: vi.fn(),
}));
vi.mock('@/shared/api/generated/shop-ratings/shop-ratings', () => ({
  ratingsControllerShop: vi.fn().mockResolvedValue({
    statusCode: 200,
    message: 'OK',
    data: {
      summary: {
        mode: 'EVIDENCE',
        count: 2,
        average: 4.8,
        distribution: { '5': 2 },
        verifiedBuyerCount: 2,
        rank: 'INSUFFICIENT_REVIEWS',
      },
      ratings: [
        {
          id: 'rev-1',
          shopId: 'shop-1',
          stars: 5,
          comment: 'Exact measurements and fast shipping.',
          reply: null,
          updatedAt: '2026-05-10T00:00:00.000Z',
          verifiedTransaction: true,
        },
      ],
    },
  }),
}));

describe('ShopStorefrontPage & ProductDetailsSection shop link', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    shopLogo.url = null;
    shopVerification.approved = false;
    sessionState.status = 'authenticated';
    sessionState.data = { user: { id: 'user-1', fullName: 'Buyer One' } };
  });

  it('renders public shop header, rating summary, product grid, and follow action', async () => {
    renderWithQuery(<ShopStorefrontPage shopId="shop-1" />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Hanoi Archive' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Lemaire wool overcoat')).toBeInTheDocument();
    expect(screen.queryByText('Verified')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Report shop' }),
    ).toBeInTheDocument();
    const reviewsTrigger = await screen.findByRole('button', {
      name: /4\.8/i,
    });
    fireEvent.click(reviewsTrigger);
    expect(
      await screen.findByText('Exact measurements and fast shipping.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close/i }));
    expect(screen.queryByText('Not enough reviews')).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText('Shop owner verified'),
    ).not.toBeInTheDocument();

    const followButton = screen.getByRole('button', { name: /Follow shop/i });
    await waitFor(() => expect(followButton).not.toBeDisabled());
    fireEvent.click(followButton);
    await waitFor(() => {
      expect(followShopMock).toHaveBeenCalledWith('shop-1', {});
    });
  });

  it('shows a plain empty state when the public summary is empty', async () => {
    vi.mocked(ratingsControllerShop).mockResolvedValueOnce({
      data: { summary: { count: 0, average: null }, ratings: [] },
    } as never);
    renderWithQuery(<ShopStorefrontPage shopId="shop-1" />);
    expect(await screen.findByText('No reviews yet')).toBeInTheDocument();
    expect(screen.queryByText('New independent shop')).not.toBeInTheDocument();
  });

  it('shows owner verification and compact review rank inside the review drawer', async () => {
    shopVerification.approved = true;
    vi.mocked(ratingsControllerShop).mockResolvedValueOnce({
      data: {
        summary: { count: 12, average: 4.8, rank: 'WELL_RATED' },
        ratings: [],
      },
    } as never);
    renderWithQuery(<ShopStorefrontPage shopId="shop-1" />);
    fireEvent.click(screen.getByLabelText('Shop owner verified'));
    expect(screen.getByText('Shop owner verified')).toBeVisible();
    fireEvent.click(await screen.findByRole('button', { name: /4\.8/i }));
    expect((await screen.findAllByText('Well rated')).length).toBeGreaterThanOrEqual(
      1,
    );
  });

  it('shows shop initials when the logo image cannot load', () => {
    shopLogo.url = 'https://images.example.com/missing-logo.png';
    renderWithQuery(<ShopStorefrontPage shopId="shop-1" />);

    fireEvent.error(screen.getByRole('img', { name: 'Hanoi Archive' }));

    expect(screen.getByText('HA')).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: 'Hanoi Archive' }),
    ).not.toBeInTheDocument();
  });

  it('does not show zero reviews when the summary request fails', async () => {
    vi.mocked(ratingsControllerShop).mockRejectedValueOnce(
      new Error('Unavailable'),
    );
    renderWithQuery(<ShopStorefrontPage shopId="shop-1" />);
    expect(await screen.findByText('Reviews unavailable')).toBeInTheDocument();
    expect(screen.queryByText('No reviews yet')).not.toBeInTheDocument();
  });

  it('links shop name on ProductDetailsSection to /shops/[shopId]', () => {
    const product = {
      id: 'prod-1',
      shopId: 'shop-1',
      title: 'Wool coat',
      description: 'Clean wool coat',
      measurements: {},
      defects: [],
      repairs: null,
      shop: { id: 'shop-1', name: 'Hanoi Archive' },
    } as unknown as ProductControllerFindOne200Data;

    renderWithQuery(
      <ProductDetailsSection
        product={product}
        media={[]}
        onHowToMeasure={vi.fn()}
      />,
    );

    const shopLink = screen.getByRole('link', { name: /Hanoi Archive/i });
    expect(shopLink).toHaveAttribute('href', '/shops/shop-1');
  });
});
