'use client';

import {
  shopFinanceControllerAddBank,
  shopFinanceControllerEditBank,
} from '@/shared/api/generated/shop-finance/shop-finance';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import type { ShopBankAccount } from '../api/shop-bank-accounts';

const BANK_CODE_REGEX = /^[A-Z0-9_-]{2,40}$/;
const ACCOUNT_NUMBER_REGEX = /^[0-9]{4,40}$/;

const shopBankAccountSchema = z.object({
  bankCode: z
    .string()
    .transform((v) => v.trim().toUpperCase())
    .refine((v) => BANK_CODE_REGEX.test(v), {
      message:
        'Enter a valid bank code (2–40 uppercase letters, digits, _ or -).',
    }),
  accountNumber: z
    .string()
    .transform((v) => v.replace(/\s+/g, ''))
    .refine((v) => ACCOUNT_NUMBER_REGEX.test(v), {
      message: 'Enter a valid account number (4–40 digits).',
    }),
  accountName: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length >= 2 && v.length <= 150, {
      message: 'Account holder name must be 2–150 characters.',
    }),
  isDefault: z.boolean(),
  ownerConfirmed: z.boolean().refine((v) => v, {
    message: 'Please confirm this payout account belongs to the shop owner.',
  }),
});

export type ShopBankAccountFormValues = z.input<typeof shopBankAccountSchema>;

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
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<
    ShopBankAccountFormValues,
    unknown,
    z.output<typeof shopBankAccountSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(shopBankAccountSchema),
    defaultValues: {
      bankCode: editing?.bankCode ?? '',
      accountNumber: editing?.accountNumber ?? '',
      accountName: editing?.accountName ?? '',
      isDefault: editing ? editing.isDefault : defaultIsDefault,
      ownerConfirmed: Boolean(editing),
    },
  });

  const saveMutation = useMutation({
    mutationFn: (values: z.output<typeof shopBankAccountSchema>) => {
      const payload = {
        bankCode: values.bankCode,
        accountNumber: values.accountNumber,
        accountName: values.accountName,
        ownerConfirmed: true as const,
        isDefault: values.isDefault,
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

  const onSubmit = handleSubmit((values) => {
    saveMutation.mutate(values);
  });

  return {
    register,
    errors,
    saveError: saveMutation.error,
    isPending: saveMutation.isPending,
    handleSubmit: onSubmit,
  };
}
