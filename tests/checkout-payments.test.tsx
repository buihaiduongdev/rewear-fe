import { CheckoutPage } from '@/features/checkout/components/CheckoutPage';
import { useCheckoutPage } from '@/features/checkout/hooks/use-checkout-page';
import { readPaymentSession } from '@/modules/payment/payment-session';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const routerPush = vi.hoisted(() => vi.fn());
const routerReplace = vi.hoisted(() => vi.fn());
const codMutateAsync = vi.hoisted(() => vi.fn());
const cancelMutate = vi.hoisted(() => vi.fn());
const checkoutRefetch = vi.hoisted(() => vi.fn());
const quoteMutate = vi.hoisted(() => vi.fn());
const mockApi = vi.hoisted(() => ({
  createMomoPayment: vi.fn(),
  createPayosPayment: vi.fn(),
  fetchCoinBalance: vi.fn(),
  selectCheckoutCoins: vi.fn(),
  changeCheckoutAddress: vi.fn(),
  payWithWallet: vi.fn(),
  confirmWalletCheckout: vi.fn(),
  saveLastPaymentSession: vi.fn(),
  redirectToExternalUrl: vi.fn(),
}));

const mockWalletData = vi.hoisted(() => ({
  current: { data: { balance: 250000, currency: 'VND', credits: [] } },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush, replace: routerReplace }),
  useSearchParams: () => new URLSearchParams('id=chk-1'),
}));

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'user-1', name: 'Linh' } },
  }),
}));

vi.mock('@/modules/cart/hooks/use-cart', () => ({
  cartQueryKey: () => ['cart'],
  useCart: () => ({ data: { data: { groups: [] } } }),
}));

vi.mock('@/modules/cart/components/CartLink', () => ({
  CartLink: () => <span>Cart</span>,
}));

vi.mock('@/shared/components/marketplace/MarketplaceHeader', () => ({
  MarketplaceHeader: () => <header>Header</header>,
}));

vi.mock('@/shared/components/marketplace/MobileNavigation', () => ({
  MobileNavigation: () => null,
}));

vi.mock('@/shared/components/marketplace/ProductPhoto', () => ({
  ProductPhoto: ({ title }: { title: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={title} src="/test.jpg" />
  ),
}));

vi.mock('@/modules/address', () => ({
  AddAddressDialog: () => null,
  DeliveryAddressModal: ({
    open,
    onSelect,
  }: {
    open: boolean;
    onSelect: (id: string) => void;
  }) =>
    open ? (
      <button onClick={() => onSelect('address-hanoi')}>
        Use Hanoi address
      </button>
    ) : null,
}));

vi.mock('@/shared/api/query-generated/user-addresses/user-addresses', () => ({
  useUserAddressControllerFindAll: () => ({ data: { data: [] } }),
}));

vi.mock('@/shared/api/query-generated/wallet/wallet', () => ({
  useWalletControllerMine: () => ({ data: mockWalletData.current }),
}));

vi.mock('@/shared/api/query-generated/cod/cod', () => ({
  codControllerPlace: codMutateAsync,
}));

vi.mock('@/shared/api/query-generated/checkout/checkout', () => ({
  useCheckoutControllerFind: () => ({
    isPending: false,
    refetch: checkoutRefetch,
    data: {
      data: {
        id: 'chk-1',
        status: 'HELD',
        expiresAt: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
        holdSeconds: 600,
        removedItems: [],
        subtotal: 200000,
        coinDiscount: 0,
        currency: 'VND',
        paymentReady: false,
        address: {
          recipientName: 'Nguyen Thuy Linh',
          phone: '0903112233',
          addressLine1: '72 Le Thanh Ton',
          wardName: 'Ben Nghe',
          provinceName: 'Ho Chi Minh City',
        },
        orders: [
          {
            id: 'co-1',
            shopId: 'shop-1',
            shopName: 'Hanoi Archive',
            subtotal: 200000,
            shippingFee: 25000,
            items: [
              {
                productId: 'prod-1',
                title: 'Lemaire wool coat',
                price: 200000,
                size: 'M',
                condition: 'GOOD',
                coverUrl: null,
              },
            ],
          },
        ],
      },
    },
  }),
  useCheckoutControllerCreate: () => ({ mutate: vi.fn(), isPending: false }),
  useCheckoutControllerCancel: () => ({
    mutate: cancelMutate,
    isPending: false,
  }),
  useCheckoutControllerQuote: (options?: {
    mutation?: { onSuccess?: (res: unknown) => void };
  }) => ({
    isPending: false,
    isSuccess: false,
    isError: false,
    mutate: () => {
      options?.mutation?.onSuccess?.({
        data: quoteMutate() ?? {
          status: 'AVAILABLE',
          environment: 'SANDBOX',
          carrier: 'GHN',
          parcelMethod: 'BOUNDING_STACK_V1',
          quotedAt: new Date().toISOString(),
          orders: [
            {
              orderId: 'co-1',
              status: 'AVAILABLE',
              fee: 25000,
              estimatedDeliveryAt: null,
              reason: null,
            },
          ],
          totalShippingFee: 25000,
          grandTotal: 225000,
          currency: 'VND',
          paymentReady: false,
        },
      });
    },
  }),
}));

vi.mock('@/modules/payment/payment-session', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/modules/payment/payment-session')>()),
  redirectToExternalUrl: mockApi.redirectToExternalUrl,
}));
vi.mock('@/shared/api/generated/checkout/checkout', () => ({
  checkoutControllerChangeAddress: mockApi.changeCheckoutAddress,
  checkoutControllerSelectCoins: mockApi.selectCheckoutCoins,
}));
vi.mock('@/shared/api/generated/coins/coins', () => ({
  coinControllerBalance: mockApi.fetchCoinBalance,
}));
vi.mock('@/shared/api/generated/wallet/wallet', () => ({
  walletControllerPay: mockApi.payWithWallet,
}));
vi.mock('@/shared/api/query-generated/payments/payments', () => ({
  paymentControllerCreate: mockApi.createPayosPayment,
  paymentControllerFind: vi.fn(),
  paymentControllerReconcile: vi.fn(),
}));

function renderCheckout() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CheckoutPage />
    </QueryClientProvider>,
  );
}

describe('CheckoutPage payments', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    quoteMutate.mockReset();
    sessionStorage.clear();
    mockWalletData.current = {
      data: { balance: 250000, currency: 'VND', credits: [] },
    };
    mockApi.fetchCoinBalance.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        balance: 50000,
        heldBalance: 0,
      },
    });
    mockApi.selectCheckoutCoins.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: { coinDiscount: 20000 },
    });
    mockApi.createMomoPayment.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        id: 'pay-payos-1',
        checkoutId: 'chk-1',
        amount: 225000,
        state: 'PENDING',
        payUrl: 'https://pay.payos.vn/web/123',
        paidAt: null,
        refunds: [],
      },
    });
    mockApi.createPayosPayment.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        id: 'pay-payos-1',
        checkoutId: 'chk-1',
        amount: 225000,
        state: 'PENDING',
        payUrl: 'https://pay.payos.vn/web/123',
        paidAt: null,
        refunds: [],
      },
    });
    mockApi.payWithWallet.mockResolvedValue({
      statusCode: 200,
      message: 'ok',
      data: {
        id: 'debit-1',
        checkoutId: 'chk-1',
        amount: 205000,
        paidAt: '2026-12-11T00:00:00.000Z',
      },
    });
    codMutateAsync.mockResolvedValue({ data: [{ id: 'ord-1' }] });
  });

  it('lets the buyer retry a rejected GHN quote while keeping payment disabled', async () => {
    quoteMutate.mockReturnValueOnce({
      status: 'UNAVAILABLE',
      orders: [
        {
          orderId: 'co-1',
          status: 'UNAVAILABLE',
          reason: 'CARRIER_REJECTED',
          fee: null,
        },
      ],
      totalShippingFee: null,
      grandTotal: null,
    });
    renderCheckout();

    expect(
      await screen.findByText('GHN could not confirm shipping for this order.'),
    ).toBeInTheDocument();
    const pay = screen.getByRole('button', { name: /payos/i });
    expect(pay).toBeDisabled();
    fireEvent.click(
      screen.getByRole('button', { name: 'Retry shipping estimate' }),
    );
    await waitFor(() => expect(pay).toBeEnabled());
  });

  it('saves the selected delivery address and re-quotes the held checkout', async () => {
    const original = renderHook(() => useCheckoutPage(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={new QueryClient()}>
          {children}
        </QueryClientProvider>
      ),
    });
    const newAddress = {
      ...original.result.current.data!.address,
      addressLine1: '1 Hoang Dieu',
    };
    mockApi.changeCheckoutAddress.mockResolvedValue({
      data: {
        ...original.result.current.data,
        deliveryAddressId: 'address-hanoi',
        address: newAddress,
      },
    });
    original.unmount();
    renderCheckout();
    await waitFor(() => expect(quoteMutate).toHaveBeenCalledTimes(1));
    quoteMutate.mockReturnValueOnce({
      status: 'AVAILABLE',
      orders: [
        { orderId: 'co-1', status: 'AVAILABLE', fee: 53900, reason: null },
      ],
      totalShippingFee: 53900,
      grandTotal: 253900,
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Change' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Use Hanoi address' }));
    await waitFor(() =>
      expect(mockApi.changeCheckoutAddress).toHaveBeenCalledWith('chk-1', {
        addressId: 'address-hanoi',
      }),
    );
    await waitFor(() => expect(quoteMutate).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText('Estimated checkout total')).toHaveTextContent(
      /253[.,]900/,
    );
  });

  it('defaults to PayOS payment and redirects to payUrl', async () => {
    renderCheckout();

    const payButton = await screen.findByRole('button', {
      name: /Pay now via PayOS/i,
    });
    expect(payButton).toBeEnabled();
    fireEvent.click(payButton);

    await waitFor(() =>
      expect(mockApi.createPayosPayment).toHaveBeenCalledWith(
        'chk-1',
        { requestId: expect.any(String) },
        expect.objectContaining({ timeout: expect.any(Number) }),
      ),
    );
    expect(readPaymentSession('user-1')).toEqual({
      paymentId: 'pay-payos-1',
      checkoutId: 'chk-1',
      provider: 'PAYOS',
      amount: 225000,
    });
    expect(mockApi.redirectToExternalUrl).toHaveBeenCalledWith(
      'https://pay.payos.vn/web/123',
    );
  });

  it('switches to PayOS VietQR via PaymentMethodModal and redirects to PayOS', async () => {
    renderCheckout();

    const changeButtons = await screen.findAllByRole('button', {
      name: 'Change',
    });
    fireEvent.click(changeButtons[changeButtons.length - 1]);

    fireEvent.click(screen.getByRole('radio', { name: /PayOS VietQR/i }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Use selected method' }),
    );

    const payosButton = screen.getByRole('button', {
      name: /Pay now via PayOS/i,
    });
    fireEvent.click(payosButton);

    await waitFor(() =>
      expect(mockApi.createPayosPayment).toHaveBeenCalledWith(
        'chk-1',
        { requestId: expect.any(String) },
        expect.objectContaining({ timeout: expect.any(Number) }),
      ),
    );
    expect(mockApi.redirectToExternalUrl).toHaveBeenCalledWith(
      'https://pay.payos.vn/web/123',
    );
  });

  it('switches to COD and places a COD order redirecting to /orders', async () => {
    renderCheckout();

    const changeButtons = await screen.findAllByRole('button', {
      name: 'Change',
    });
    fireEvent.click(changeButtons[changeButtons.length - 1]);

    fireEvent.click(screen.getByRole('radio', { name: /Cash on Delivery/i }));
    fireEvent.click(
      screen.getByRole('button', { name: 'Use selected method' }),
    );

    fireEvent.click(screen.getByRole('button', { name: /Place COD order/i }));

    await waitFor(() =>
      expect(codMutateAsync).toHaveBeenCalledWith('chk-1', {
        expectedTotal: 225000,
      }),
    );
    expect(routerPush).toHaveBeenCalledWith('/orders');
  });

  it('uses one wallet payment request after applying reward coins', async () => {
    renderCheckout();

    const coinsCheckbox = await screen.findByLabelText('Use Reward Coins');
    await waitFor(() => expect(coinsCheckbox).toBeEnabled());
    fireEvent.click(coinsCheckbox);

    await waitFor(() =>
      expect(mockApi.selectCheckoutCoins).toHaveBeenCalledWith('chk-1', {
        requestId: expect.any(String),
        amount: 20000,
      }),
    );

    const walletCheckbox = screen.getByLabelText('Pay with Refund Wallet');
    expect(walletCheckbox).toBeEnabled();
    fireEvent.click(walletCheckbox);

    const walletPayBtn = screen.getByRole('button', {
      name: /Pay 205\.000.*with Wallet/i,
    });
    fireEvent.click(walletPayBtn);

    await waitFor(() =>
      expect(mockApi.payWithWallet).toHaveBeenCalledWith('chk-1', {
        expectedTotal: 205000,
      }),
    );
    expect(mockApi.payWithWallet).toHaveBeenCalledTimes(1);
    expect(mockApi.confirmWalletCheckout).not.toHaveBeenCalled();
    expect(routerPush).toHaveBeenCalledWith('/orders');
  });

  it('opens the shared Help & returns policy modal from checkout footer', async () => {
    renderCheckout();

    const helpBtn = await screen.findByRole('button', {
      name: 'Help & returns',
    });
    fireEvent.click(helpBtn);

    expect(await screen.findByText('How RE.WEAR works')).toBeInTheDocument();
  });

  it('never redirects to an untrusted gateway URL', async () => {
    mockApi.createPayosPayment.mockResolvedValueOnce({
      data: {
        id: 'pay-unsafe',
        checkoutId: 'chk-1',
        amount: 225000,
        state: 'PENDING',
        payUrl: 'https://pay.payos.vn.evil.example/pay',
        paidAt: null,
        refunds: [],
      },
    });
    renderCheckout();
    fireEvent.click(
      await screen.findByRole('button', { name: /Pay now via PayOS/i }),
    );
    await waitFor(() => expect(mockApi.createPayosPayment).toHaveBeenCalled());
    expect(mockApi.redirectToExternalUrl).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /payment|gateway/i,
    );
  });

  it('requires explicit review when the server changes the payable amount', async () => {
    mockApi.createPayosPayment.mockResolvedValueOnce({
      data: {
        id: 'pay-changed',
        checkoutId: 'chk-1',
        amount: 230000,
        state: 'PENDING',
        payUrl: 'https://pay.payos.vn/web/changed',
        paidAt: null,
        refunds: [],
      },
    });
    renderCheckout();
    fireEvent.click(
      await screen.findByRole('button', { name: /Pay now via PayOS/i }),
    );
    await waitFor(() => expect(mockApi.createPayosPayment).toHaveBeenCalled());
    expect(mockApi.redirectToExternalUrl).not.toHaveBeenCalled();
    expect(
      await screen.findByText(/amount.*changed|review.*amount/i),
    ).toBeInTheDocument();
  });

  it('keeps wallet selected when its balance falls instead of falling back to MoMo', async () => {
    const view = renderCheckout();
    const checkbox = await screen.findByLabelText('Pay with Refund Wallet');
    await waitFor(() => expect(checkbox).toBeEnabled());
    fireEvent.click(checkbox);
    mockWalletData.current = {
      data: { balance: 1000, currency: 'VND', credits: [] },
    };
    const client = new QueryClient();
    view.rerender(
      <QueryClientProvider client={client}>
        <CheckoutPage />
      </QueryClientProvider>,
    );
    expect(
      screen.getByRole('button', { name: /Pay .*with Wallet/i }),
    ).toBeDisabled();
    expect(mockApi.createMomoPayment).not.toHaveBeenCalled();
  });

  it('does not cancel a checkout while Reward Coins selection is in flight', async () => {
    let resolve!: (value: unknown) => void;
    mockApi.selectCheckoutCoins.mockReturnValueOnce(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const client = new QueryClient();
    const { result } = renderHook(() => useCheckoutPage(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await waitFor(() => expect(result.current.maxApplicableCoins).toBe(20000));
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.handleToggleCoins(true);
    });
    act(() => result.current.handleCancelCheckout());
    expect(cancelMutate).not.toHaveBeenCalled();
    await act(async () => {
      resolve({ data: { coinDiscount: 20000 } });
      await pending;
    });
  });

  it('does not select Reward Coins while checkout cancellation is in flight', async () => {
    const client = new QueryClient();
    const { result } = renderHook(() => useCheckoutPage(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await waitFor(() => expect(result.current.maxApplicableCoins).toBe(20000));
    act(() => result.current.handleCancelCheckout());
    expect(cancelMutate).toHaveBeenCalledTimes(1);
    await act(() => result.current.handleToggleCoins(true));
    expect(mockApi.selectCheckoutCoins).not.toHaveBeenCalled();
  });
});
