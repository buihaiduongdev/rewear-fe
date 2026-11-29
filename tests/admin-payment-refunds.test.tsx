import { AdminPaymentRefundsPage } from '@/features/admin/refunds/components/AdminPaymentRefundsPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  resolve: vi.fn(),
  auth: {
    id: 'admin-1',
    role: 'ADMIN',
    status: 'authenticated',
    error: undefined as string | undefined,
  },
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: mocks.auth.status,
    data: {
      user: { id: mocks.auth.id, role: mocks.auth.role },
      error: mocks.auth.error,
    },
  }),
  signOut: vi.fn(),
}));
vi.mock('@/modules/payment/admin-refunds-api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  adminPaymentRefundApi: { list: mocks.list, resolve: mocks.resolve },
}));

const refund = {
  id: '11111111-1111-4111-8111-111111111111',
  paymentId: '22222222-2222-4222-8222-222222222222',
  checkoutId: null,
  buyerId: '33333333-3333-4333-8333-333333333333',
  provider: 'PAYOS',
  providerTransId: 'bank-transaction-1',
  amount: 120000,
  reason: 'LATE_OR_INVALID_CAPTURE',
  state: 'REVIEW_REQUIRED',
  resolutionMethod: null,
  resolutionNote: null,
  resolvedById: null,
  resolvedAt: null,
  alertedAt: null,
  createdAt: '2026-11-29T01:00:00Z',
  updatedAt: '2026-11-29T01:00:00Z',
};
function mount() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <AdminPaymentRefundsPage />
    </QueryClientProvider>,
  );
  return { client, ...view };
}
async function openReview() {
  fireEvent.click(
    await screen.findByRole('button', { name: /Review refund/i }),
  );
  return screen.getByRole('dialog');
}
describe('admin late-payment refunds', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(mocks.auth, {
      id: 'admin-1',
      role: 'ADMIN',
      status: 'authenticated',
      error: undefined,
    });
    mocks.list.mockResolvedValue({ data: { refunds: [refund] } });
    mocks.resolve.mockResolvedValue({
      data: {
        ...refund,
        state: 'COMPLETED',
        resolutionMethod: 'WALLET_CREDIT',
      },
    });
  });
  it('does not fetch protected data for non-admin or invalid sessions', async () => {
    mocks.auth.role = 'USER';
    mount();
    expect(await screen.findByText('Access denied')).toBeInTheDocument();
    expect(mocks.list).not.toHaveBeenCalled();
    expect(mocks.resolve).not.toHaveBeenCalled();
  });

  it('does not fetch refunds while authentication is loading or has failed', () => {
    mocks.auth.error = 'RefreshAccessTokenError';
    mount();
    expect(screen.getByText('Sign in required')).toBeInTheDocument();
    expect(mocks.list).not.toHaveBeenCalled();
  });
  it('loads review-required refunds by default and filters on the server', async () => {
    mount();
    await screen.findByText(/120\.000/);
    expect(mocks.list).toHaveBeenCalledWith(
      'REVIEW_REQUIRED',
      expect.any(AbortSignal),
    );
    fireEvent.change(screen.getByLabelText('Refund status'), {
      target: { value: 'COMPLETED' },
    });
    await waitFor(() =>
      expect(mocks.list).toHaveBeenCalledWith(
        'COMPLETED',
        expect.any(AbortSignal),
      ),
    );
  });
  it('shows errors and lets an admin retry the list without resolving anything', async () => {
    mocks.list.mockRejectedValueOnce(new Error('Refund service unavailable'));
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Refund service unavailable',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByText(/120\.000/);
    expect(mocks.resolve).not.toHaveBeenCalled();
  });
  it('shows an empty review queue', async () => {
    mocks.list.mockResolvedValue({ data: { refunds: [] } });
    mount();
    expect(
      await screen.findByText('No refunds match this status.'),
    ).toBeInTheDocument();
  });
  it('requires manual transfer evidence before recording completion', async () => {
    mount();
    const dialog = await openReview();
    fireEvent.click(
      within(dialog).getByLabelText('Record completed bank transfer'),
    );
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Record transfer completed' }),
    );
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      /note|reference/i,
    );
    expect(mocks.resolve).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByLabelText('Bank reference'), {
      target: { value: ' REF-001 ' },
    });
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Record transfer completed' }),
    );
    await waitFor(() =>
      expect(mocks.resolve).toHaveBeenCalledWith(refund.id, {
        action: 'MANUAL_TRANSFER',
        bankReference: 'REF-001',
      }),
    );
  });
  it('clearly identifies the test-wallet action and prevents concurrent duplicate submissions', async () => {
    mocks.resolve.mockReturnValueOnce(new Promise(() => {}));
    mount();
    const dialog = await openReview();
    expect(within(dialog).getByText(/SIMULATION/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByLabelText('Credit test wallet'));
    const submit = within(dialog).getByRole('button', {
      name: 'Credit test wallet',
    });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(mocks.resolve).toHaveBeenCalledTimes(1));
    expect(mocks.resolve).toHaveBeenCalledWith(refund.id, {
      action: 'CREDIT_WALLET',
    });
  });
  it.each(['COMPLETED', 'QUEUED', 'UNKNOWN'])(
    'does not offer a new financial resolution for %s',
    async (state) => {
      mocks.list.mockResolvedValue({
        data: { refunds: [{ ...refund, state }] },
      });
      mount();
      fireEvent.click(
        await screen.findByRole('button', { name: /View refund/i }),
      );
      const dialog = screen.getByRole('dialog');
      expect(
        within(dialog).queryByLabelText('Credit test wallet'),
      ).not.toBeInTheDocument();
      expect(
        within(dialog).queryByLabelText('Record completed bank transfer'),
      ).not.toBeInTheDocument();
    },
  );
  it('does not leave the old admin dialog visible after switching accounts', async () => {
    const view = mount();
    await openReview();
    mocks.auth.role = 'USER';
    mocks.auth.id = 'buyer-1';
    view.rerender(
      <QueryClientProvider client={view.client}>
        <AdminPaymentRefundsPage />
      </QueryClientProvider>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Access denied')).toBeInTheDocument();
  });

  it('refreshes a failed resolution before letting an admin submit again', async () => {
    mocks.list
      .mockResolvedValueOnce({ data: { refunds: [refund] } })
      .mockRejectedValue(new Error('Refresh unavailable'));
    mocks.resolve.mockRejectedValueOnce(new Error('Resolution response lost'));
    mount();
    const dialog = await openReview();
    fireEvent.click(within(dialog).getByLabelText('Credit test wallet'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Credit test wallet' }),
    );
    await waitFor(() =>
      expect(mocks.list.mock.calls.length).toBeGreaterThan(1),
    );
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Resolution response lost',
    );
    expect(
      within(dialog).getByRole('button', { name: 'Credit test wallet' }),
    ).toBeDisabled();
    expect(mocks.resolve).toHaveBeenCalledTimes(1);
  });

  it('shows completed history after an uncertain response is confirmed by refresh', async () => {
    mocks.list
      .mockResolvedValueOnce({ data: { refunds: [refund] } })
      .mockResolvedValue({
        data: {
          refunds: [
            {
              ...refund,
              state: 'COMPLETED',
              resolutionMethod: 'MANUAL_TRANSFER',
              resolutionNote: 'REF-VERIFIED',
              resolvedById: '44444444-4444-4444-8444-444444444444',
              resolvedAt: '2026-11-29T02:00:00Z',
            },
          ],
        },
      });
    mocks.resolve.mockRejectedValueOnce(new Error('Resolution response lost'));
    mount();
    const dialog = await openReview();
    fireEvent.click(within(dialog).getByLabelText('Credit test wallet'));
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Credit test wallet' }),
    );
    expect(
      await screen.findByText(
        'This refund is completed. No further resolution can be recorded.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('REF-VERIFIED')).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Credit test wallet'),
    ).not.toBeInTheDocument();
    expect(mocks.resolve).toHaveBeenCalledTimes(1);
  });
});
