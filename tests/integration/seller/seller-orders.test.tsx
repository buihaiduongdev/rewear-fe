import { SellerOrdersSection } from '@/features/seller/orders/components/SellerOrdersSection';
import { SellerPendingOrders } from '@/features/seller/orders/components/SellerPendingOrders';
import { SellerOverviewSection } from '@/features/seller/workspace/components/SellerOverviewSection';
import {
  orderControllerAccept,
  orderControllerReject,
} from '@/shared/api/query-generated/orders/orders';
import {
  shipmentControllerCreate,
  shipmentControllerLabel,
} from '@/shared/api/query-generated/shipments/shipments';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithQuery } from '../../_helpers/test-utils';

const useShopOrders = vi.hoisted(() => vi.fn());
const useShipmentView = vi.hoisted(() => vi.fn());
const useShopFinance = vi.hoisted(() => vi.fn());
const shopDisputes = vi.hoisted(() => vi.fn());

vi.mock('@/shared/api/query-generated/orders/orders', () => ({
  useOrderControllerShopList: useShopOrders,
  orderControllerAccept: vi.fn(),
  orderControllerReject: vi.fn(),
}));

vi.mock('@/shared/api/query-generated/shop-finance/shop-finance', () => ({
  useShopFinanceControllerViewFinance: useShopFinance,
}));

vi.mock('@/shared/api/generated/disputes/disputes', () => ({
  disputeControllerShop: shopDisputes,
}));

vi.mock('@/shared/api/query-generated/shipments/shipments', () => ({
  useShipmentControllerShopView: useShipmentView,
  getShipmentControllerShopViewQueryKey: (shopId: string, id: string) => [
    `/api/shops/${shopId}/orders/${id}/shipment`,
  ],
  shipmentControllerCreate: vi.fn(),
  shipmentControllerLabel: vi.fn(),
}));

const wrap = (ui: React.ReactElement) => renderWithQuery(ui);

const sampleOrders = [
  {
    id: 'ord-pending-1',
    orderCode: 'RW-AAA1111111',
    status: 'pending',
    paymentMethod: 'MOMO',
    total: 350000,
    subtotal: 320000,
    shippingFee: 30000,
    sellerConfirmBy: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
    handoverBy: null,
    disputeDeadlineAt: null,
    receiptConfirmedAt: null,
    cancelRequestedAt: null,
    cancelState: null,
    cancellationNote: null,
    address: { recipientName: 'Nguyen Thuy Linh', phone: '0903112233' },
    items: [{ title: 'Lemaire coat', size: 'M', price: 320000 }],
  },
  {
    id: 'ord-prep-2',
    orderCode: 'RW-BBB2222222',
    status: 'preparing',
    paymentMethod: 'COD',
    total: 240000,
    subtotal: 210000,
    shippingFee: 30000,
    sellerConfirmBy: new Date().toISOString(),
    handoverBy: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
    disputeDeadlineAt: null,
    receiptConfirmedAt: null,
    cancelRequestedAt: '2026-11-26T09:00:00Z',
    cancelState: null,
    cancellationNote: null,
    address: { recipientName: 'Tran Minh', phone: '0911222333' },
    items: [
      {
        title: 'Wool trousers',
        size: 'L',
        price: 210000,
        coverUrl: '/wool.jpg',
      },
    ],
  },
  {
    id: 'ord-deliv-3',
    orderCode: 'RW-CCC3333333',
    status: 'delivered',
    paymentMethod: 'PAYOS',
    total: 520000,
    subtotal: 490000,
    shippingFee: 30000,
    sellerConfirmBy: new Date().toISOString(),
    handoverBy: null,
    disputeDeadlineAt: new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString(),
    receiptConfirmedAt: null,
    cancelRequestedAt: null,
    cancelState: null,
    cancellationNote: null,
    address: { recipientName: 'Le Ha', phone: '0988777666' },
    items: [{ title: 'Cashmere knit', size: 'S', price: 490000 }],
  },
];

describe('SellerOverviewSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: sampleOrders },
    });
    useShopFinance.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: { available: 450000 } },
    });
    shopDisputes.mockResolvedValue({ data: [] });
  });

  it('displays shop activity KPIs and recent orders', () => {
    const onNavigate = vi.fn();
    wrap(
      <SellerOverviewSection
        shopId="shop-1"
        shopName="Hanoi Archive"
        enabled
        onNavigate={onNavigate}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Overview' }),
    ).toBeInTheDocument();
    expect(screen.getByText('RW-AAA1111111')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Pending orders/i }));
    expect(onNavigate).toHaveBeenCalledWith('orders', 'pending');
  });
});

describe('SellerOrdersSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useShipmentView.mockReturnValue({
      isPending: false,
      data: {
        data: {
          id: 'ship-1',
          orderId: 'ord-prep-2',
          state: 'READY',
          orderCode: 'GHN-998877',
          codAmount: 240000,
          carrierFee: 30000,
        },
      },
    });
  });

  it('treats a missing shipment as normal before booking and keeps other failures visible', () => {
    useShopOrders.mockReturnValue({
      isPending: false,
      data: { data: [sampleOrders[1]] },
    });
    const refetch = vi.fn();
    useShipmentView.mockReturnValue({
      isError: true,
      error: { isAxiosError: true, response: { status: 404 } },
      refetch,
    });
    wrap(<SellerOrdersSection shopId="shop-1" enabled />);
    fireEvent.click(screen.getByText('RW-BBB2222222'));
    expect(
      screen.getByText(/No carrier shipment booked yet/),
    ).toBeInTheDocument();
    expect(useShipmentView).toHaveBeenLastCalledWith(
      'shop-1',
      'ord-prep-2',
      expect.objectContaining({
        query: expect.objectContaining({ meta: { skipErrorToast: true } }),
      }),
    );

    useShipmentView.mockReturnValue({
      isError: true,
      error: { isAxiosError: true, response: { status: 503 } },
      refetch,
    });
    fireEvent.click(screen.getByRole('button', { name: /^close\s*×?$/i }));
    fireEvent.click(screen.getAllByText('RW-BBB2222222')[0]);
    expect(
      screen.getByText('Could not load carrier shipment details.'),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Retry shipment status' }),
    );
    expect(refetch).toHaveBeenCalledOnce();
  });

  it('filters by status tab, accepts/rejects pending orders, and shows 72h escrow countdown', async () => {
    const refetch = vi.fn().mockResolvedValue({});
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      isFetching: false,
      refetch,
      data: { data: sampleOrders },
    });
    vi.mocked(orderControllerAccept).mockResolvedValue({} as never);
    vi.mocked(orderControllerReject).mockResolvedValue({} as never);

    wrap(<SellerOrdersSection shopId="shop-1" enabled />);

    expect(screen.getByText('RW-AAA1111111')).toBeInTheDocument();
    expect(screen.getByText(/Escrow · \d+h/i)).toBeInTheDocument();

    // Accept pending order
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    await waitFor(() =>
      expect(orderControllerAccept).toHaveBeenCalledWith(
        'shop-1',
        'ord-pending-1',
        {},
      ),
    );

    // Reject pending order via modal
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    fireEvent.change(screen.getByLabelText('Rejection reason'), {
      target: { value: 'Out of stock' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() =>
      expect(orderControllerReject).toHaveBeenCalledWith(
        'shop-1',
        'ord-pending-1',
        { reason: 'Out of stock' },
      ),
    );

    // Switch status filter to Preparing
    fireEvent.click(screen.getByRole('button', { name: 'Before delivery' }));
    fireEvent.click(screen.getByRole('button', { name: 'Preparing' }));
    expect(useShopOrders).toHaveBeenLastCalledWith(
      'shop-1',
      { status: 'preparing', limit: 21, offset: 0 },
      { query: { enabled: true } },
    );
  });

  it('books GHN shipment and prints A5 label', async () => {
    const refetch = vi.fn().mockResolvedValue({});
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      isFetching: false,
      refetch,
      data: { data: [sampleOrders[1]] },
    });
    vi.mocked(shipmentControllerCreate).mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: { id: 'ship-1', orderCode: 'GHN-998877' },
    } as never);
    vi.mocked(shipmentControllerLabel).mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: { url: 'https://dev-online-gateway.ghn.vn/a5/label-1.pdf' },
    } as never);

    wrap(<SellerOrdersSection shopId="shop-1" enabled />);

    // Book GHN shipment
    fireEvent.click(screen.getByRole('button', { name: 'Book carrier' }));
    await waitFor(() =>
      expect(shipmentControllerCreate).toHaveBeenCalledWith(
        'shop-1',
        'ord-prep-2',
        {},
      ),
    );

    expect(
      await screen.findByRole('img', { name: 'Wool trousers' }),
    ).toHaveAttribute('src', expect.stringMatching(/\/wool\.jpg$/));
    expect(
      screen.queryByRole('button', { name: /print.*a5/i }),
    ).not.toBeInTheDocument();
    useShipmentView.mockReturnValue({
      isPending: false,
      data: {
        data: {
          state: 'BOOKED',
          orderCode: 'GHN-998877',
          codAmount: 240000,
          carrierFee: 30000,
        },
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /^close\s*×?$/i }));
    fireEvent.click(screen.getAllByText('RW-BBB2222222')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Print A5 label' }));
    await waitFor(() =>
      expect(shipmentControllerLabel).toHaveBeenCalledWith(
        'shop-1',
        'ord-prep-2',
        {},
      ),
    );
    expect(openSpy).toHaveBeenCalledWith(
      'https://dev-online-gateway.ghn.vn/a5/label-1.pdf',
      '_blank',
      'noopener,noreferrer',
    );

    openSpy.mockRestore();
  });
});

describe('SellerPendingOrders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useShopOrders.mockReset();
  });

  it('requests pending orders for the shop and displays returned values', () => {
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: {
        data: [
          {
            id: 'order-123',
            total: 125000,
            sellerConfirmBy: '2026-11-22T12:00:00Z',
            items: [{}, {}],
          },
        ],
      },
    });
    render(<SellerPendingOrders shopId="shop-123" enabled />);
    expect(useShopOrders).toHaveBeenCalledWith(
      'shop-123',
      { status: 'pending', limit: 20, offset: 0 },
      { query: { enabled: true } },
    );
    expect(screen.getByText('order-123')).toBeInTheDocument();
    expect(screen.getByText(/125\.000/)).toBeInTheDocument();
    expect(screen.getByText('2 items')).toBeInTheDocument();
  });

  it('shows loading, empty and retryable error states', () => {
    const retry = vi.fn();
    useShopOrders.mockReturnValue({ isPending: true, isError: false });
    const { rerender } = render(
      <SellerPendingOrders shopId="shop-123" enabled />,
    );
    expect(screen.getByText('Loading orders…')).toBeInTheDocument();
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      data: { data: [] },
    });
    rerender(<SellerPendingOrders shopId="shop-123" enabled />);
    expect(
      screen.getByText('No orders awaiting confirmation.'),
    ).toBeInTheDocument();
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: true,
      refetch: retry,
    });
    rerender(<SellerPendingOrders shopId="shop-123" enabled />);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledOnce();
  });
  it('accepts and rejects orders through the API and refreshes the list', async () => {
    const refetch = vi.fn().mockResolvedValue({});
    useShopOrders.mockReturnValue({
      isPending: false,
      isError: false,
      refetch,
      data: {
        data: [
          {
            id: 'order-123',
            total: 125000,
            sellerConfirmBy: '2026-11-22T12:00:00Z',
            items: [{}],
          },
        ],
      },
    });
    vi.mocked(orderControllerAccept).mockResolvedValue({} as never);
    vi.mocked(orderControllerReject).mockResolvedValue({} as never);
    render(<SellerPendingOrders shopId="shop-123" enabled />);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    await waitFor(() =>
      expect(orderControllerAccept).toHaveBeenCalledWith(
        'shop-123',
        'order-123',
        {},
      ),
    );
    await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    fireEvent.change(screen.getByLabelText('Rejection reason'), {
      target: { value: 'Unavailable' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm rejection' }));
    await waitFor(() =>
      expect(orderControllerReject).toHaveBeenCalledWith(
        'shop-123',
        'order-123',
        { reason: 'Unavailable' },
      ),
    );
    await waitFor(() => expect(refetch).toHaveBeenCalledTimes(2));
  });
});
