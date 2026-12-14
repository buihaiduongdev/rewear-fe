'use client';

import { type FormEvent, useState } from 'react';

import {
  shopFinanceControllerAddBank,
  shopFinanceControllerEditBank,
} from '@/shared/api/generated/shop-finance/shop-finance';
import { useMutation } from '@tanstack/react-query';

import {
  type BankAccountValidationErrors,
  type ShopBankAccount,
  validateBankAccountFields,
} from '../api/shop-bank-accounts';

export function useShopBankAccountForm({
  shopId,
  editing,
  defaultIsDefault,
  onSuccess,
}: {
  shopId: string;
  editing?: ShopBankAccount | null;
  defaultIsDefault: boolean;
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

  return {
    bankCode,
    accountNumber,
    accountName,
    isDefault,
    ownerConfirmed,
    setBankCode,
    setAccountNumber,
    setAccountName,
    setIsDefault,
    setOwnerConfirmed,
    errors,
    saveError: saveMutation.error,
    isPending: saveMutation.isPending,
    handleSubmit,
  };
}
