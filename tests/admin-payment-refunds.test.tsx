import { AdminPaymentRefundsPage } from '@/features/admin/refunds/components/AdminPaymentRefundsPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ list: vi.fn(), role: 'ADMIN' }));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'admin-1', role: mocks.role } },
  }),
  signOut: vi.fn(),
}));
vi.mock('@/modules/payment/admin-refunds-api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  adminPaymentRefundApi: { list: mocks.list },
}));

const refund = {
  paymentId: '22222222-2222-4222-8222-222222222222',
  checkoutId: '33333333-3333-4333-8333-333333333333',
  provider: 'PAYOS',
  providerTransId: 'bank-transaction-1',
  amount: 120000,
  state: 'COMPLETED',
  createdAt: '2026-11-29T01:00:00Z',
};

function mount() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AdminPaymentRefundsPage />
    </QueryClientProvider>,
  );
}

describe('admin late-payment refunds', () => {
  beforeEach(() => {
    mocks.role = 'ADMIN';
    mocks.list.mockReset();
  });

  it('does not fetch financial history for a non-admin', () => {
    mocks.role = 'USER';
    mount();
    expect(screen.getByText('Access denied')).toBeInTheDocument();
    expect(mocks.list).not.toHaveBeenCalled();
  });

  it('shows wallet credits by default and filters for unresolved payments', async () => {
    mocks.list
      .mockResolvedValueOnce({ data: { refunds: [refund] } })
      .mockResolvedValueOnce({
        data: {
          refunds: [
            {
              ...refund,
              providerTransId: null,
              amount: null,
              state: 'REVIEW_REQUIRED',
            },
          ],
        },
      });
    mount();
    expect(await screen.findByText('bank-transaction-1')).toBeInTheDocument();
    expect(
      screen.getByRole('cell', { name: 'Credited to wallet' }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Refund status'), {
      target: { value: 'REVIEW_REQUIRED' },
    });
    await waitFor(() =>
      expect(mocks.list).toHaveBeenLastCalledWith(
        'REVIEW_REQUIRED',
        expect.anything(),
      ),
    );
    expect(
      await screen.findByRole('cell', { name: 'Unverified' }),
    ).toBeInTheDocument();
  });

  it('allows refresh after a read failure', async () => {
    mocks.list
      .mockRejectedValueOnce(new Error('Could not read refunds'))
      .mockResolvedValueOnce({ data: { refunds: [] } });
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not read refunds',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Refresh refunds' }));
    expect(
      await screen.findByText('No refunds match this status.'),
    ).toBeInTheDocument();
  });
});
