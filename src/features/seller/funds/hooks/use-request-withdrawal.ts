'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { shopFinanceControllerRequestPayout } from '@/shared/api/generated/shop-finance/shop-finance';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { createWithdrawalSchema } from '../utils/seller-funds.util';

type WithdrawalFormValues = {
  amountText: string;
  bankAccountId: string;
};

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
  const [requestId] = useState(() => `WD-${crypto.randomUUID()}`);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    WithdrawalFormValues,
    unknown,
    { amount: number; bankAccountId: string }
  >({
    mode: 'onChange',
    resolver: zodResolver(createWithdrawalSchema(available)),
    defaultValues: {
      amountText: available > 0 ? String(available) : '',
      bankAccountId: defaultBankId,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: { amount: number; bankAccountId: string }) =>
      shopFinanceControllerRequestPayout(shopId, {
        requestId,
        amount: values.amount,
        bankAccountId: values.bankAccountId,
      }),
    onSuccess: () => onSuccess(),
  });

  const onSubmit = handleSubmit((values) => {
    if (mutation.isPending) return;
    mutation.mutate(values);
  });

  const error =
    errors.amountText?.message ??
    errors.bankAccountId?.message ??
    (mutation.error ? getApiErrorMessage(mutation.error) : null);

  return {
    register,
    error,
    isPending: mutation.isPending,
    handleSubmit: onSubmit,
  };
}
