'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { shopFinanceControllerRequestPayout } from '@/shared/api/generated/shop-finance/shop-finance';
import { useMutation } from '@tanstack/react-query';

export function useRequestWithdrawal({
  shopId,
  available,
  defaultBankId,
  onSuccess,
}: {
  shopId: string;
  available: number;
  defaultBankId: string;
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

  return {
    amountText,
    setAmountText,
    bankAccountId,
    setBankAccountId,
    error,
    isPending: mutation.isPending,
    handleSubmit,
  };
}
