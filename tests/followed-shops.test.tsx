import { FollowedShopsPage } from '@/features/account/components/FollowedShopsPage';
import { FollowShopButton } from '@/modules/shop-follows/components/FollowShopButton';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  unfollow: vi.fn(),
  getState: vi.fn(),
  follow: vi.fn(),
  status: 'authenticated',
  id: 'buyer-1',
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: mocks.status,
    data: { user: { id: mocks.id } },
  }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/account/followed-shops',
}));
vi.mock('@/shared/api/generated/shops/shops', () => ({
  shopControllerFindFollowedShops: mocks.list,
  shopControllerUnfollow: mocks.unfollow,
  shopControllerFollowState: mocks.getState,
  shopControllerFollow: mocks.follow,
}));
vi.mock('@/shared/components/marketplace/MarketplaceHeader', () => ({
  MarketplaceHeader: () => null,
}));
vi.mock('@/shared/components/marketplace/MarketplaceFooter', () => ({
  MarketplaceFooter: () => null,
}));
vi.mock('@/shared/components/marketplace/MobileNavigation', () => ({
  MobileNavigation: () => null,
}));
vi.mock('@/modules/cart/components/CartLink', () => ({ CartLink: () => null }));
const item = {
  shopId: 'shop-1',
  shop: { id: 'shop-1', name: 'Vintage shop', status: 'ACTIVE' },
};
function mount(child = <FollowedShopsPage />) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>{child}</QueryClientProvider>,
    ),
  };
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.status = 'authenticated';
  mocks.id = 'buyer-1';
  mocks.list.mockResolvedValue({
    data: {
      data: [item],
      meta: { totalItems: 1 },
      links: { current: 'page=1' },
    },
  });
  mocks.getState.mockResolvedValue({
    data: { shopId: 'shop-1', following: true },
  });
  mocks.unfollow.mockResolvedValue({
    data: { shopId: 'shop-1', following: false },
  });
});
it('opens followed shops and synchronizes unfollow with the shared follow button', async () => {
  mount(
    <>
      <FollowedShopsPage />
      <FollowShopButton shopId="shop-1" shopName="Vintage shop" />
    </>,
  );
  expect(
    await screen.findByRole('link', { name: 'Vintage shop' }),
  ).toHaveAttribute('href', '/shops/shop-1');
  await screen.findByRole('button', { name: 'Following' });
  mocks.list.mockResolvedValue({
    data: { data: [], meta: { totalItems: 0 }, links: { current: 'page=1' } },
  });
  fireEvent.click(
    screen.getByRole('button', { name: 'Unfollow Vintage shop' }),
  );
  expect(
    await screen.findByText('You are not following any shops yet.'),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Follow shop' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});
it('does not fetch another account’s private list for guests', async () => {
  mocks.status = 'unauthenticated';
  mount();
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
    'href',
    '/login?callbackUrl=%2Faccount%2Ffollowed-shops',
  );
  await waitFor(() => expect(mocks.list).not.toHaveBeenCalled());
});
it('shows a retry action after the list fails', async () => {
  mocks.list.mockRejectedValueOnce(new Error('offline'));
  mount();
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(
    await screen.findByRole('link', { name: 'Vintage shop' }),
  ).toBeInTheDocument();
});
it('does not assume a failed follow-state request means not following', async () => {
  mocks.getState.mockRejectedValue(new Error('offline'));
  mount(<FollowShopButton shopId="shop-1" shopName="Vintage shop" />);
  expect(
    await screen.findByRole('button', { name: 'Retry follow status' }),
  ).toBeInTheDocument();
  expect(mocks.follow).not.toHaveBeenCalled();
});

it('returns to the preceding page after unfollowing its last shop', async () => {
  mocks.list.mockImplementation(({ page }: { page: number }) =>
    Promise.resolve({
      data: {
        data: [
          {
            ...item,
            shopId: page > 1 ? 'shop-21' : 'shop-1',
            shop: {
              ...item.shop,
              id: page > 1 ? 'shop-21' : 'shop-1',
              name: page > 1 ? 'Last shop' : 'Vintage shop',
            },
          },
        ],
        meta: { totalItems: 21 },
        links: {
          current: 'page=' + page,
          next: page === 1 ? 'page=2' : undefined,
        },
      },
    }),
  );
  mount();
  await screen.findByRole('link', { name: 'Vintage shop' });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('link', { name: 'Last shop' });
  expect(mocks.list).toHaveBeenCalledWith({ limit: 20, page: 2 });
  mocks.list.mockResolvedValue({
    data: {
      data: [item],
      meta: { totalItems: 20 },
      links: { current: 'page=1' },
    },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Unfollow Last shop' }));
  expect(
    await screen.findByRole('link', { name: 'Vintage shop' }),
  ).toBeInTheDocument();
  expect(mocks.unfollow).toHaveBeenCalledWith('shop-21');
});

it('does not reveal cached shops after switching accounts', async () => {
  const { rerender, client } = mount();
  await screen.findByRole('link', { name: 'Vintage shop' });
  mocks.id = 'buyer-2';
  mocks.list.mockResolvedValue({
    data: { data: [], meta: { totalItems: 0 }, links: { current: 'page=1' } },
  });
  // Keep the query client so this verifies account-specific cache keys.
  rerender(
    <QueryClientProvider client={client}>
      <FollowedShopsPage />
    </QueryClientProvider>,
  );
  expect(
    await screen.findByText('You are not following any shops yet.'),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole('link', { name: 'Vintage shop' }),
  ).not.toBeInTheDocument();
});
