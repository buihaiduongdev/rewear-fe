import { ShopRatingSummary } from '@/modules/ratings/components/ShopRatingSummary';
import { ReportViolationDialog } from '@/modules/reports/components/ReportViolationDialog';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  ratings: vi.fn(),
  create: vi.fn(),
  authenticated: true,
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: mocks.authenticated ? 'authenticated' : 'unauthenticated',
    data: mocks.authenticated ? { user: { id: 'buyer' } } : null,
  }),
}));
vi.mock('@/shared/api/generated/shop-ratings/shop-ratings', () => ({
  ratingsControllerShop: mocks.ratings,
}));
vi.mock('@/shared/api/generated/violation-reports/violation-reports', () => ({
  reportControllerCreate: mocks.create,
}));
function mount(ui: React.ReactNode) {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {ui}
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticated = true;
  mocks.create.mockResolvedValue({ data: { id: 'report' } });
});
it('shows the actual zero review count', async () => {
  mocks.ratings.mockResolvedValue({
    data: { summary: { count: 0, average: null }, ratings: [] },
  });
  mount(<ShopRatingSummary shopId="shop-1" shopName="Shop" />);
  expect(await screen.findByText('0 reviews')).toBeInTheDocument();
});
it('does not invent a zero count on rating errors', async () => {
  mocks.ratings.mockRejectedValue(new Error('Unavailable'));
  mount(<ShopRatingSummary shopId="shop-1" shopName="Shop" />);
  await waitFor(() => expect(mocks.ratings).toHaveBeenCalled());
  expect(screen.queryByText('0 reviews')).not.toBeInTheDocument();
});
it('reports a fixed shop target without a listing selector', async () => {
  mount(<ReportViolationDialog shopId="actual-shop" />);
  fireEvent.click(screen.getByRole('button', { name: 'Report shop' }));
  expect(
    screen.queryByRole('button', { name: 'This listing' }),
  ).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/Details/), {
    target: { value: 'Misleading shop description' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit report' }));
  await waitFor(() =>
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({ targetType: 'SHOP', targetId: 'actual-shop' }),
      { headers: { 'Idempotency-Key': expect.any(String) } },
    ),
  );
  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'Submit report' }),
    ).not.toBeInTheDocument(),
  );
});
it('sends guests back to the shop after login', () => {
  mocks.authenticated = false;
  mount(<ReportViolationDialog shopId="actual-shop" />);
  expect(screen.getByRole('link', { name: 'Report shop' })).toHaveAttribute(
    'href',
    '/login?callbackUrl=%2Fshops%2Factual-shop',
  );
});
it('keeps the shop report open with an error so the buyer can retry', async () => {
  mocks.create.mockRejectedValueOnce(new Error('Report service unavailable'));
  mount(<ReportViolationDialog shopId="actual-shop" />);
  fireEvent.click(screen.getByRole('button', { name: 'Report shop' }));
  fireEvent.change(screen.getByLabelText(/Details/), {
    target: { value: 'Misleading shop description' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit report' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Report service unavailable',
  );
  expect(screen.getByLabelText(/Details/)).toHaveValue(
    'Misleading shop description',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Submit report' }));
  await waitFor(() => expect(mocks.create).toHaveBeenCalledTimes(2));
  expect(mocks.create.mock.calls[1][1]).toEqual(mocks.create.mock.calls[0][1]);
});
it('retains product reporting as the default when a listing is provided', async () => {
  mount(<ReportViolationDialog productId="product-1" shopId="actual-shop" />);
  fireEvent.click(
    screen.getByRole('button', { name: 'Report listing / shop' }),
  );
  fireEvent.change(screen.getByLabelText(/Details/), {
    target: { value: 'Misleading product description' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Submit report' }));
  await waitFor(() =>
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({ targetType: 'PRODUCT', targetId: 'product-1' }),
      { headers: { 'Idempotency-Key': expect.any(String) } },
    ),
  );
});
