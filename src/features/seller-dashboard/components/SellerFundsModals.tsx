'use client';

import { useState } from 'react';

import { shopFinanceControllerRequestPayout } from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerViewPayouts200DataAccountsItem as ShopBankAccount } from '@/shared/api/models';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';
import { useMutation } from '@tanstack/react-query';

export function maskAccountNumber(accountNumber: string) {
  return `•••• ${accountNumber.slice(-4)}`;
}

export function RequestWithdrawalModal({
  shopId,
  available,
  accounts,
  defaultBankId,
  onClose,
  onSuccess,
}: {
  shopId: string;
  available: number;
  accounts: ShopBankAccount[];
  defaultBankId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [amountText, setAmountText] = useState(
    available > 0 ? String(available) : '',
  );
  const [bankAccountId, setBankAccountId] = useState(defaultBankId);
  const [error, setError] = useState<string | null>(null);
  const [requestId] = useState(() => `WD-${crypto.randomUUID()}`);

  const mutation = useMutation({
    mutationFn: (amount: number) =>
      shopFinanceControllerRequestPayout(shopId, {
        requestId,
        amount,
        bankAccountId,
      }),
    onSuccess: () => onSuccess(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (mutation.isPending) return;
    const input = amountText.trim();
    const amount = Number(input);
    if (!/^\d+$/.test(input) || !Number.isSafeInteger(amount) || amount <= 0) {
      setError(
        'Enter a positive whole amount in VND using digits only, for example 50000.',
      );
      return;
    }
    if (amount > available) {
      setError('Amount exceeds your available balance.');
      return;
    }
    if (!bankAccountId) {
      setError('Select a receiving bank account first.');
      return;
    }
    mutation.mutate(amount);
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[520px] rounded-none border p-8 shadow-xl outline-none"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>

          <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Request withdrawal
          </DialogTitle>

          <div className="space-y-4">
            <div className="bg-rewear-soft space-y-1 p-4">
              <label
                htmlFor="withdraw-amount"
                className="text-rewear-muted block text-xs font-semibold"
              >
                Amount (VND) · Max {formatPrice(available)}
              </label>
              <input
                id="withdraw-amount"
                inputMode="numeric"
                required
                value={amountText}
                onChange={(e) => setAmountText(e.target.value)}
                className="text-rewear-text w-full bg-transparent font-mono text-base font-semibold outline-none"
              />
            </div>

            <div className="bg-rewear-soft space-y-1 p-4">
              <label
                htmlFor="withdraw-bank"
                className="text-rewear-muted block text-xs font-semibold"
              >
                Receiving account
              </label>
              <select
                id="withdraw-bank"
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
                className="text-rewear-text w-full bg-transparent text-sm font-semibold outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.bankCode} · {maskAccountNumber(acc.accountNumber)} ·{' '}
                    {acc.accountName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-rewear-muted text-sm">
            The amount is reserved until processing finishes.
          </p>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 h-12 w-full text-sm font-semibold transition disabled:opacity-50"
          >
            {mutation.isPending ? 'Submitting…' : 'Request withdrawal'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SettlementInfoModal({ onClose }: { onClose: () => void }) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[560px] rounded-none border p-8 shadow-xl outline-none"
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Settlement
          </h2>
          <div className="space-y-5 text-sm leading-6">
            <div>
              <h3 className="font-semibold">Pending → Available</h3>
              <p className="text-rewear-muted mt-1">
                Funds stay pending for 72 hours after delivery while the buyer
                inspection window is open.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Claims</h3>
              <p className="text-rewear-muted mt-1">
                An open dispute or return claim pauses settlement for the
                affected amount until resolved.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Withdrawals</h3>
              <p className="text-rewear-muted mt-1">
                Platform commission is deducted before funds become available to
                withdraw.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
