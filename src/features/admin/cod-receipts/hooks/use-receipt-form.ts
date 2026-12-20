'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CodControllerRecordReceiptBody as CodReceiptInput } from '@/shared/api/models';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import {
  type CodReceiptFormValues,
  createCodReceiptFormSchema,
} from '../utils/parse-cod-receipt-form';

export function useReceiptForm({
  orderCode,
  remaining,
  isPending,
  serverError,
  onSave,
}: {
  orderCode: string;
  remaining: number;
  isPending: boolean;
  serverError: Error | null;
  onSave: (input: CodReceiptInput, image?: File) => void;
}) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<
    CodReceiptFormValues,
    unknown,
    { input: CodReceiptInput; image?: File }
  >({
    mode: 'onChange',
    resolver: zodResolver(createCodReceiptFormSchema(remaining)),
    defaultValues: {
      cashAmount: '',
      feeDeducted: '0',
      bankReference: '',
      evidence: '',
      evidenceImage: undefined,
    },
  });

  const evidenceImage = useWatch({ control, name: 'evidenceImage' });

  const setEvidenceImage = (file?: File) => {
    setValue('evidenceImage', file);
  };

  const fillFullBalance = () => {
    setValue('cashAmount', String(remaining), { shouldValidate: true });
    setValue('feeDeducted', '0', { shouldValidate: true });
    setValue('bankReference', `GHN-${orderCode}`, { shouldValidate: true });
    setValue('evidence', `GHN COD settlement for ${orderCode}`, {
      shouldValidate: true,
    });
  };

  const onSubmit = handleSubmit((parsed) => {
    if (isPending) return;
    onSave(parsed.input, parsed.image);
  });

  const validationError =
    errors.cashAmount?.message ??
    errors.feeDeducted?.message ??
    errors.bankReference?.message ??
    errors.evidence?.message ??
    errors.evidenceImage?.message;

  const error =
    validationError || (serverError ? getApiErrorMessage(serverError) : '');

  return {
    register,
    evidenceImage,
    setEvidenceImage,
    fillFullBalance,
    error,
    handleSubmit: onSubmit,
  };
}
