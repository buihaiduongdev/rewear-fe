import { SellerFundsSection } from '@/features/seller/funds/components/SellerFundsSection';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithQuery } from '../../_helpers/test-utils';

const { api, useFinance } = vi.hoisted(() => ({
  api: {
    getOwnerPayouts: vi.fn(),
    requestPayout: vi.fn(),
    cancelPayout: vi.fn(),
    addBankAccount: vi.fn(),
    deleteBankAccount: vi.fn(),
  },
  useFinance: vi.fn(),
}));

vi.mock('@/shared/api/generated/shop-finance/shop-finance', () => ({
  shopFinanceControllerViewPayouts: api.getOwnerPayouts,
  shopFinanceControllerRequestPayout: api.requestPayout,
  shopFinanceControllerCancelPayout: api.cancelPayout,
  shopFinanceControllerAddBank: api.addBankAccount,
  shopFinanceControllerDeleteBank: api.deleteBankAccount,
}));
vi.mock('@/shared/api/query-generated/shop-finance/shop-finance', () => ({
  useShopFinanceControllerViewFinance: useFinance,
}));

const renderFunds = () =>
  renderWithQuery(<SellerFundsSection shopId="shop-1" enabled={true} />, {
    mutationsRetry: false,
  });

describe('SellerFundsSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useFinance.mockReturnValue({
      isPending: false,
      isError: false,
      refetch: vi.fn(),
      data: {
        data: {
          available: 2400000,
          held: 1800000,
          payoutLocked: 500000,
          paidOut: 1200000,
          settlements: [
            {
              id: 'settlement-1',
              orderId: 'order-1',
              orderCode: 'RW-1234567890',
              amount: 77600,
              createdAt: '2026-11-25T08:00:00.000Z',
            },
          ],
          refunds: [
            {
              id: 'refund-1',
              orderId: 'order-1',
              orderCode: 'RW-1234567890',
              sellerDebit: 38800,
              createdAt: '2026-11-25T08:00:00.000Z',
            },
          ],
          entries: [
            {
              id: 'entry-1',
              orderId: 'order-2',
              orderCode: 'RW-1234567891',
              type: 'COD_SHIPPING_DEBIT',
              amount: 41800,
              createdAt: '2026-11-25T08:00:00.000Z',
            },
          ],
        },
      },
    });
    api.getOwnerPayouts.mockResolvedValue({
      data: {
        accounts: [
          {
            id: 'bank-1',
            shopId: 'shop-1',
            bankCode: 'VCB',
            accountNumber: '0011004892',
            accountName: 'NGUYEN LINH',
            isDefault: true,
            confirmedBy: 'owner-1',
            confirmedAt: '2026-11-20T00:00:00.000Z',
            deletedAt: null,
            createdAt: '2026-11-20T00:00:00.000Z',
            updatedAt: '2026-11-20T00:00:00.000Z',
          },
        ],
        payouts: [
          {
            id: 'payout-1',
            shopId: 'shop-1',
            ownerId: 'owner-1',
            requestId: 'WD-0261',
            mode: 'EVIDENCE',
            status: 'SUCCEEDED',
            amount: 500000,
            bankAccountId: 'bank-1',
            recipientSnapshot: {
              bankCode: 'VCB',
              accountNumber: '0011004892',
              accountName: 'NGUYEN LINH',
            },
            createdAt: '2026-11-25T08:00:00.000Z',
            updatedAt: '2026-11-25T08:00:00.000Z',
            dueAt: null,
            processedAt: null,
            completedAt: null,
            bankReference: null,
            bankTransferredAt: null,
            reason: null,
          },
        ],
      },
    });
    api.requestPayout.mockResolvedValue({ data: { id: 'payout-2' } });
    api.cancelPayout.mockResolvedValue({ data: { id: 'payout-1' } });
  });

  it('shows balances, bank summary, payout history, and submits a withdrawal request', async () => {
    renderFunds();

    expect(
      await screen.findByRole('heading', { name: 'Funds' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2\.400\.000/)).toBeInTheDocument();
    expect(screen.getByText(/1\.800\.000/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Request withdrawal' }));
    const amountInput = await screen.findByLabelText(/Amount \(VND\)/i);
    fireEvent.change(amountInput, { target: { value: '600000' } });

    const submitButtons = screen.getAllByRole('button', {
      name: 'Request withdrawal',
    });
    fireEvent.click(submitButtons[submitButtons.length - 1]);

    await waitFor(() =>
      expect(api.requestPayout).toHaveBeenCalledWith(
        'shop-1',
        expect.objectContaining({
          amount: 600000,
          bankAccountId: 'bank-1',
          requestId: expect.any(String),
        }),
      ),
    );

    fireEvent.click(screen.getByRole('tab', { name: /Withdrawals/i }));
    expect(screen.getByText('WD-0261')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Order funds' }));
    const settlements = screen.getByRole('table', {
      name: 'Order settlements & deductions',
    });
    const settledOrder = within(settlements).getByRole('row', {
      name: /RW-1234567890/,
    });
    expect(within(settledOrder).getByText(/77\.600/)).toBeVisible();
    expect(within(settledOrder).getByText(/-38\.800/)).toBeVisible();
    expect(
      within(settlements).getByRole('row', { name: /RW-1234567891.*-41\.800/ }),
    ).toBeVisible();
  });

  it('allows cancelling a pending withdrawal', async () => {
    const { data } = await api.getOwnerPayouts();
    api.getOwnerPayouts.mockResolvedValue({
      data: {
        ...data,
        payouts: data.payouts.map((payout: { status: string }) => ({
          ...payout,
          status: 'PENDING',
        })),
      },
    });
    renderFunds();

    expect(
      await screen.findByRole('button', { name: 'Request withdrawal' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Request withdrawal' }),
    ).toHaveAttribute('title', 'A withdrawal is already pending or processing.');

    fireEvent.click(screen.getByRole('tab', { name: /Withdrawals/i }));
    const cancelButton = await screen.findByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelButton);

    await waitFor(() =>
      expect(api.cancelPayout).toHaveBeenCalledWith('shop-1', 'payout-1'),
    );
  });
});
