'use client';

import { type FormEvent, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerAddBank,
  shopFinanceControllerEditBank,
} from '@/shared/api/generated/shop-finance/shop-finance';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useMutation } from '@tanstack/react-query';

import {
  type BankAccountValidationErrors,
  COMMON_VN_BANKS,
  type ShopBankAccount,
  validateBankAccountFields,
} from '../api/shop-bank-accounts';

export function ShopBankAccountDialog({
  shopId,
  editing,
  defaultIsDefault = true,
  onClose,
  onSuccess,
}: {
  shopId: string;
  editing?: ShopBankAccount | null;
  defaultIsDefault?: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}) {
  const [bankCode, setBankCode] = useState(editing?.bankCode ?? '');
  const [accountNumber, setAccountNumber] = useState(
    editing?.accountNumber ?? '',
  );
  const [accountName, setAccountName] = useState(editing?.accountName ?? '');
  const [isDefault, setIsDefault] = useState(
    editing ? editing.isDefault : defaultIsDefault,
  );
  const [ownerConfirmed, setOwnerConfirmed] = useState(Boolean(editing));
  const [errors, setErrors] = useState<BankAccountValidationErrors>({});

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        bankCode: bankCode.trim().toUpperCase(),
        accountNumber: accountNumber.replace(/\s+/g, ''),
        accountName: accountName.trim(),
        ownerConfirmed: true as const,
        isDefault,
      };
      return editing
        ? shopFinanceControllerEditBank(shopId, editing.id, payload)
        : shopFinanceControllerAddBank(shopId, payload);
    },
    onSuccess: async () => {
      await onSuccess();
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateBankAccountFields({
      bankCode,
      accountNumber,
      accountName,
      ownerConfirmed,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    saveMutation.mutate();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="border-rewear-border bg-rewear-surface max-w-[520px] rounded-none border p-6 sm:max-w-[520px] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-sm font-semibold"
          >
            Close ×
          </button>
        </div>
        <DialogHeader className="gap-2">
          <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            {editing ? 'Edit bank account' : 'Add bank account'}
          </DialogTitle>
          <DialogDescription className="text-rewear-muted text-sm">
            Enter the shop owner&apos;s bank details for seller payouts.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="mt-2 space-y-4">
          <div className="space-y-1">
            <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
              <label
                htmlFor="settings-bank-code"
                className="block text-sm font-semibold"
              >
                Bank code
              </label>
              <input
                id="settings-bank-code"
                type="text"
                list="settings-vn-banks"
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value.toUpperCase())}
                placeholder="e.g. VCB, TCB, MB"
                className="h-6 w-full bg-transparent font-mono text-sm uppercase focus:outline-none"
              />
              <datalist id="settings-vn-banks">
                {COMMON_VN_BANKS.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </datalist>
            </div>
            {errors.bankCode && (
              <p role="alert" className="text-destructive text-xs">
                {errors.bankCode}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
              <label
                htmlFor="settings-account-number"
                className="block text-sm font-semibold"
              >
                Account number
              </label>
              <input
                id="settings-account-number"
                type="text"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) =>
                  setAccountNumber(e.target.value.replace(/[^0-9\s]/g, ''))
                }
                placeholder="e.g. 0123456789"
                className="h-6 w-full bg-transparent font-mono text-sm focus:outline-none"
              />
            </div>
            {errors.accountNumber && (
              <p role="alert" className="text-destructive text-xs">
                {errors.accountNumber}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
              <label
                htmlFor="settings-account-name"
                className="block text-sm font-semibold"
              >
                Account holder name
              </label>
              <input
                id="settings-account-name"
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="e.g. NGUYEN MINH ANH"
                className="h-6 w-full bg-transparent text-base focus:outline-none"
              />
            </div>
            {errors.accountName && (
              <p role="alert" className="text-destructive text-xs">
                {errors.accountName}
              </p>
            )}
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="border-rewear-border size-4"
            />
            <span>Set as default payout account</span>
          </label>

          <div className="space-y-1">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={ownerConfirmed}
                onChange={(e) => setOwnerConfirmed(e.target.checked)}
                className="border-rewear-border size-4"
              />
              <span>I confirm this account belongs to the shop owner.</span>
            </label>
            {errors.ownerConfirmed && (
              <p role="alert" className="text-destructive text-xs">
                {errors.ownerConfirmed}
              </p>
            )}
          </div>

          {!!saveMutation.error && (
            <p role="alert" className="text-destructive text-sm">
              {getApiErrorMessage(saveMutation.error)}
            </p>
          )}

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex min-h-12 w-full cursor-pointer items-center justify-center text-sm font-semibold transition disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving…' : 'Save bank account'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
