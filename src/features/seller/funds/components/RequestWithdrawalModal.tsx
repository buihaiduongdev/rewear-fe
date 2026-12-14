'use client';

import type { ShopFinanceControllerViewPayouts200DataAccountsItem as ShopBankAccount } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';

import { useRequestWithdrawal } from '../hooks/use-request-withdrawal';
import { maskAccountNumber } from '../utils/seller-funds.util';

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
  const {
    amountText,
    setAmountText,
    bankAccountId,
    setBankAccountId,
    error,
    isPending,
    handleSubmit,
  } = useRequestWithdrawal({ shopId, available, defaultBankId, onSuccess });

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
            disabled={isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 h-12 w-full text-sm font-semibold transition disabled:opacity-50"
          >
            {isPending ? 'Submitting…' : 'Request withdrawal'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
