import Link from 'next/link';

import { PaymentCancelPage } from '@/features/checkout/components/PaymentCancelPage';
import { PaymentResultPage } from '@/features/checkout/components/PaymentResultPage';
import { savePaymentSession } from '@/modules/payment/payment-session';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const status = vi.hoisted(() => ({
  requestedPaymentId: '',
  payment: undefined as
    | undefined
    | {
        state: string;
        amount: number;
        checkoutId: string;
        refunds: { state: string; amount: number }[];
      },
  authenticated: true,
  authLoading: false,
  userId: 'user-1',
  query: { isFetching: false, isError: false, refetch: vi.fn() },
  reconcile: { mutate: vi.fn(), isPending: false, isError: false },
}));
const params = vi.hoisted(() => ({
  value:
    'paymentId=11111111-1111-4111-8111-111111111111&cancel=true&status=CANCELLED',
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(params.value),
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: { user: { id: status.userId } },
    status: status.authenticated ? 'authenticated' : 'unauthenticated',
  }),
}));
vi.mock('@/modules/payment/hooks/use-payment-status', () => ({
  usePaymentStatus: (id: string) => {
    status.requestedPaymentId = id;
    return status;
  },
}));
vi.mock('@/modules/cart/components/CartLink', () => ({
  CartLink: () => <Link href="/cart">Cart</Link>,
}));
vi.mock('@/shared/components/marketplace/MarketplaceHeader', () => ({
  MarketplaceHeader: () => <header>Header</header>,
}));
vi.mock('@/shared/components/marketplace/MobileNavigation', () => ({
  MobileNavigation: () => null,
}));
describe('verified payment returns', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    status.authenticated = true;
    status.authLoading = false;
    status.query.isError = false;
    status.query.isFetching = false;
    status.payment = undefined;
    params.value =
      'paymentId=11111111-1111-4111-8111-111111111111&cancel=true&status=CANCELLED';
  });
  function payment(state: string) {
    status.payment = {
      state,
      amount: 450000,
      checkoutId: 'chk-1',
      refunds: [],
    };
  }
  it('shows server PAID even on cancel URL', () => {
    payment('PAID');
    render(<PaymentCancelPage />);
    expect(screen.getByText('Payment confirmed')).toBeInTheDocument();
    expect(screen.queryByText('Payment cancelled')).not.toBeInTheDocument();
  });
  it('uses the account-scoped internal UUID rather than the PayOS payment-link id', () => {
    const internalId = '230fbb01-8a1d-4369-87f2-6523b956b7f2';
    savePaymentSession('user-1', {
      paymentId: internalId,
      checkoutId: 'chk-1',
      provider: 'PAYOS',
      amount: 220900,
    });
    params.value =
      'id=2e4acf1083304877bf1a8c108b30cccd&orderCode=803347&status=PAID&cancel=false';
    payment('PAID');
    render(<PaymentResultPage />);
    expect(status.requestedPaymentId).toBe(internalId);
    expect(screen.getByText('Payment confirmed')).toBeInTheDocument();
  });
  it('offers order recovery when a PayOS return has no internal payment context', () => {
    params.value = 'id=2e4acf1083304877bf1a8c108b30cccd&status=PAID';
    render(<PaymentResultPage />);
    expect(status.requestedPaymentId).toBe('');
    expect(screen.getByText('Find your payment')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Check payment status' }),
    ).not.toBeInTheDocument();
  });
  it('keeps cancellation pending until backend settles', () => {
    payment('PENDING');
    render(<PaymentCancelPage />);
    expect(
      screen.getByText('Checking cancellation with PayOS'),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Check payment status' }),
    );
    expect(status.reconcile.mutate).toHaveBeenCalledWith({
      id: '11111111-1111-4111-8111-111111111111',
    });
  });
  it('carries the cancellation check back to the same checkout', () => {
    payment('PENDING');
    render(<PaymentCancelPage />);
    const href = screen
      .getByRole('link', { name: 'Return to checkout' })
      .getAttribute('href');
    expect(href).toBe(
      '/checkout?id=chk-1&checkPayment=11111111-1111-4111-8111-111111111111',
    );
  });
  it('ignores fake success and cancellation parameters without server data', () => {
    params.value =
      'paymentId=11111111-1111-4111-8111-111111111111&status=PAID&resultCode=0&cancel=true';
    render(<PaymentResultPage />);
    expect(screen.getByText('Checking payment status')).toBeInTheDocument();
    expect(screen.queryByText('Payment confirmed')).not.toBeInTheDocument();
  });
  it.each([
    ['REFUND_REQUIRED', 'Payment needs review'],
    ['REFUNDED', 'Payment refunded'],
  ])('renders %s accurately', (state, title) => {
    payment(state);
    render(<PaymentResultPage />);
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(
      screen.queryByText(/automatically refunded to your MoMo/i),
    ).not.toBeInTheDocument();
  });
  it('distinguishes network error', () => {
    status.query.isError = true;
    render(<PaymentResultPage />);
    expect(screen.getByText('Unable to verify payment')).toBeInTheDocument();
    expect(
      screen.queryByText('Payment was not completed'),
    ).not.toBeInTheDocument();
  });
  it('does not recover another account legacy storage', () => {
    params.value = 'status=PAID';
    sessionStorage.setItem(
      'lastPaymentSession',
      JSON.stringify({ paymentId: 'other', amount: 999 }),
    );
    render(<PaymentResultPage />);
    expect(screen.getByText('Find your payment')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to orders' })).toHaveAttribute(
      'href',
      '/orders',
    );
  });
  it('requires sign in before showing a result', () => {
    status.authenticated = false;
    payment('PAID');
    render(<PaymentResultPage />);
    expect(screen.getByText('Sign in to verify payment')).toBeInTheDocument();
    expect(screen.queryByText('Payment confirmed')).not.toBeInTheDocument();
  });
});
