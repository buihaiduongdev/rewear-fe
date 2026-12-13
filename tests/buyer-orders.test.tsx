import { BuyerOrderDetailPage } from '@/features/orders/components/BuyerOrderDetailPage';
import { BuyerOrdersPage } from '@/features/orders/components/BuyerOrdersPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  useOrders: vi.fn(),
  useOrderDetail: vi.fn(),
  useSession: vi.fn(),
  replace: vi.fn(),
  request: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.replace }),
}));
vi.mock('next-auth/react', () => ({ useSession: mocks.useSession }));
vi.mock('@/shared/api/query-generated/orders/orders', () => ({
  useOrderControllerBuyerList: mocks.useOrders,
  useOrderControllerBuyerDetail: mocks.useOrderDetail,
}));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: mocks.request }));
vi.mock('@/shared/components/marketplace/MarketplaceHeader', () => ({
  MarketplaceHeader: () => null,
}));
vi.mock('@/shared/components/marketplace/MobileNavigation', () => ({
  MobileNavigation: () => null,
}));
vi.mock('@/modules/cart/components/CartLink', () => ({ CartLink: () => null }));

const order = {
  id: 'order-123',
  orderCode: 'RW-0123456789',
  shopName: 'Second Story',
  status: 'pending',
  total: 230000,
  items: [{ title: 'Coat', price: 200000 }],
};
describe('buyer orders', () => {
  afterEach(() => vi.restoreAllMocks());
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useSession.mockReturnValue({
      status: 'authenticated',
      data: { user: { id: 'buyer-1' } },
    });
    mocks.useOrderDetail.mockReturnValue({
      data: {
        data: {
          ...order,
          address: {},
          status: 'preparing',
          paymentMethod: 'COD',
        },
      },
      refetch: vi.fn(),
    });
  });
  it('requests the authenticated buyer orders and displays API data', () => {
    mocks.useOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: [order] },
    });
    render(<BuyerOrdersPage />);
    expect(mocks.useOrders).toHaveBeenCalledWith(
      { limit: 21, offset: 0 },
      {
        query: {
          enabled: true,
          queryKey: ['buyer-orders', 'buyer-1', { limit: 21, offset: 0 }],
        },
      },
    );
    expect(screen.getByText('Second Story')).toBeInTheDocument();
    expect(
      screen.getByText('Awaiting seller confirmation', { selector: 'span' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/230\.000/)).toBeInTheDocument();
  });
  it('shows loading, empty, and retryable error states', () => {
    mocks.useOrders.mockReturnValue({ isPending: true, isError: false });
    const { rerender } = render(<BuyerOrdersPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading orders');
    mocks.useOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: [] },
    });
    rerender(<BuyerOrdersPage />);
    expect(screen.getByText('You have no orders yet.')).toBeInTheDocument();
    const retry = vi.fn();
    mocks.useOrders.mockReturnValue({
      isPending: false,
      isError: true,
      refetch: retry,
    });
    rerender(<BuyerOrdersPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });
  it('paginates and resets the offset when filtering by status', () => {
    mocks.useOrders.mockReturnValue({
      isPending: false,
      isFetching: false,
      isError: false,
      data: {
        data: Array.from({ length: 21 }, (_, i) => ({
          ...order,
          id: `order-${i}`,
        })),
      },
    });
    render(<BuyerOrdersPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(mocks.useOrders).toHaveBeenLastCalledWith(
      expect.objectContaining({ offset: 20 }),
      expect.anything(),
    );
    fireEvent.change(screen.getByLabelText('Filter orders by status'), {
      target: { value: 'cancelled' },
    });
    expect(mocks.useOrders).toHaveBeenLastCalledWith(
      expect.objectContaining({ offset: 0, status: 'cancelled' }),
      expect.anything(),
    );
  });
  it('does not query before authentication', () => {
    mocks.useSession.mockReturnValue({ status: 'loading', data: null });
    mocks.useOrders.mockReturnValue({ isPending: true, isError: false });
    render(<BuyerOrdersPage />);
    expect(mocks.useOrders).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        query: expect.objectContaining({ enabled: false }),
      }),
    );
  });

  it('distinguishes a COD parcel already returned to the shop', () => {
    mocks.useOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: {
        data: [
          {
            ...order,
            status: 'returns',
            paymentMethod: 'COD',
            carrierReturnedAt: '2026-12-08T10:00:00Z',
          },
        ],
      },
    });
    render(<BuyerOrdersPage />);
    expect(screen.getByText('Returned by carrier')).toBeInTheDocument();
    expect(screen.getByText('Awaiting admin review')).toBeInTheDocument();
  });

  it('submits cancellation of a confirmed COD order through the current COD route', async () => {
    mocks.request.mockResolvedValue({
      data: { ...order, status: 'cancelled' },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <BuyerOrderDetailPage id={order.id} />
      </QueryClientProvider>,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Request cancellation' }),
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('until GHN confirms the cancellation');
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Request cancellation' }),
    );

    await vi.waitFor(() => {
      expect(mocks.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: `/api/orders/${order.id}/cod/cancel`,
          data: { reason: 'CHANGE_OF_MIND' },
        }),
        undefined,
      );
    });
  });

  it.each(['WALLET', 'PAYOS'] as const)(
    'lets the buyer cancel a pending %s order',
    async (paymentMethod) => {
      mocks.useOrderDetail.mockReturnValue({
        data: { data: { ...order, address: {}, paymentMethod } },
        refetch: vi.fn(),
      });
      mocks.request.mockResolvedValue({
        data: { ...order, status: 'cancelled' },
      });
      render(
        <QueryClientProvider client={new QueryClient()}>
          <BuyerOrderDetailPage id={order.id} />
        </QueryClientProvider>,
      );
      fireEvent.click(screen.getByRole('button', { name: 'Cancel order' }));
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveTextContent(
        'the amount you paid goes back to your Rewear wallet',
      );
      fireEvent.click(
        within(dialog).getByRole('button', { name: 'Cancel order' }),
      );
      await vi.waitFor(() => {
        expect(mocks.request).toHaveBeenCalledWith(
          expect.objectContaining({
            method: 'POST',
            url: `/api/orders/${order.id}/${paymentMethod.toLowerCase()}/cancel`,
            data: {},
          }),
          undefined,
        );
      });
    },
  );

  it('keeps closed dispute details accessible after the order returns to completed', async () => {
    mocks.useOrderDetail.mockReturnValue({
      data: { data: { ...order, address: {}, status: 'completed' } },
      refetch: vi.fn(),
    });
    mocks.request.mockImplementation(async ({ url }) => ({
      data:
        url === `/api/orders/${order.id}/dispute`
          ? {
              id: 'case-123',
              state: 'CLOSED',
              issues: [
                {
                  id: 'issue-1',
                  kind: 'WRONG_ITEM',
                  description: 'Amber coat arrived instead',
                  status: 'RESOLVED_REFUND',
                  evidenceIds: [],
                },
              ],
              decisions: [],
              appeals: [],
              returns: [],
              messages: [],
              evidence: [],
            }
          : url === '/api/ratings/mine'
            ? []
            : {},
    }));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <BuyerOrderDetailPage id={order.id} />
      </QueryClientProvider>,
    );

    const toggle = await screen.findByText('Returns & disputes history');
    const history = toggle.closest('details');
    expect(history).not.toHaveAttribute('open');
    fireEvent.click(toggle);
    expect(history).toHaveAttribute('open');
    expect(screen.getByText('Amber coat arrived instead')).toBeVisible();
    fireEvent.click(toggle);
    expect(history).not.toHaveAttribute('open');
  });

  it('keeps the report open after a failed upload and submits confirmed evidence on retry', async () => {
    mocks.useOrderDetail.mockReturnValue({
      data: {
        data: {
          ...order,
          address: {},
          status: 'delivered',
          paymentMethod: 'WALLET',
          disputeDeadlineAt: new Date(Date.now() + 60_000).toISOString(),
          items: [{ ...order.items[0], productId: 'product-1' }],
        },
      },
      refetch: vi.fn(),
    });
    const uploadPath = '/api/media/upload-ticket';
    const evidencePath = `/api/orders/${order.id}/dispute-evidence`;
    const issuesPath = `/api/orders/${order.id}/dispute/issues`;
    mocks.request.mockImplementation(async ({ url }) => {
      if (url === `/api/orders/${order.id}/dispute`) {
        throw Object.assign(new Error('No dispute case'), {
          isAxiosError: true,
          response: { status: 404 },
        });
      }
      if (url === uploadPath) {
        return {
          data: {
            id: 'media-1',
            uploadUrl: 'https://storage.example.test/file',
            method: 'PUT',
            headers: {},
          },
        };
      }
      if (url === evidencePath) return { data: { id: 'evidence-1' } };
      if (url === issuesPath) return { data: {} };
      return { data: {} };
    });
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 502 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <BuyerOrderDetailPage id={order.id} />
      </QueryClientProvider>,
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Report an issue' }),
    );
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.change(dialog.getByLabelText('Description'), {
      target: { value: '  Wrong colour  ' },
    });
    fireEvent.change(dialog.getByLabelText('Evidence', { exact: true }), {
      target: {
        files: [new File(['image'], 'evidence.jpg', { type: 'image/jpeg' })],
      },
    });
    fireEvent.click(dialog.getByLabelText('The item or issue'));
    fireEvent.click(dialog.getByRole('button', { name: 'Send report' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Could not upload file to storage',
    );
    expect(
      mocks.request.mock.calls.map(([request]) => request.url),
    ).not.toContain(evidencePath);

    fireEvent.click(dialog.getByRole('button', { name: 'Send report' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(mocks.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: uploadPath,
        data: { mimeType: 'image/jpeg', sizeBytes: 5, visibility: 'private' },
      }),
    );
    expect(mocks.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: evidencePath,
        data: { mediaId: 'media-1', tags: ['ISSUE'] },
      }),
      undefined,
    );
    expect(mocks.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: issuesPath,
        data: {
          productId: 'product-1',
          kind: 'NOT_AS_DESCRIBED',
          description: 'Wrong colour',
          evidenceIds: ['evidence-1'],
        },
      }),
      undefined,
    );
  });
});
