import { z } from 'zod';

import type {
  ShopFinanceControllerViewFinance200DataPendingCodItem as PendingCodHold,
  ShopFinanceControllerViewPayouts200DataAccountsItem as ShopBankAccount,
  ShopFinanceControllerViewPayouts200DataPayoutsItem as ShopPayout,
} from '@/shared/api/models';

export function createWithdrawalSchema(available: number) {
  return z
    .object({
      amountText: z.string(),
      bankAccountId: z
        .string()
        .min(1, 'Select a receiving bank account first.'),
    })
    .superRefine((data, ctx) => {
      const input = data.amountText.trim();
      const amount = Number(input);
      if (
        !/^\d+$/.test(input) ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['amountText'],
          message:
            'Enter a positive whole amount in VND using digits only, for example 50000.',
        });
        return;
      }
      if (amount > available) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['amountText'],
          message: 'Amount exceeds your available balance.',
        });
      }
    })
    .transform((data) => ({
      amount: Number(data.amountText.trim()),
      bankAccountId: data.bankAccountId,
    }));
}

export const COD_HOLD_LABELS: Record<PendingCodHold['reason'], string> = {
  DISPUTE_OPEN: 'Dispute is open',
  DELIVERY_REVIEW: 'Delivery verification or review required',
  WAITING_DISPUTE_WINDOW: 'Waiting for the 72-hour dispute window',
  WAITING_COD_RECEIPT: 'Waiting for COD remittance',
  WAITING_SETTLEMENT: 'Waiting for settlement',
};

export function maskAccountNumber(accountNumber: string) {
  return `•••• ${accountNumber.slice(-4)}`;
}

export function getWithdrawalBlockedReason({
  payouts,
  defaultAccount,
  available,
}: {
  payouts: ShopPayout[];
  defaultAccount?: ShopBankAccount;
  available: number;
}): string | null {
  const activePayout = payouts.some(
    ({ status }) => status === 'PENDING' || status === 'PROCESSING',
  );
  if (activePayout) return 'A withdrawal is already pending or processing.';
  if (!defaultAccount) {
    return 'Add a receiving bank account to request a withdrawal.';
  }
  if (available <= 0) return 'Funds become available after order settlement.';
  return null;
}
