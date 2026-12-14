'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CodControllerRecordReceiptBody as CodReceiptInput } from '@/shared/api/models';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  type CodReceiptFormValues,
  createCodReceiptFormSchema,
} from '../utils/parse-cod-receipt-form';

export function useReceiptForm({
  remaining,
  isPending,
  serverError,
  onSave,
}: {
  remaining: number;
  isPending: boolean;
  serverError: Error | null;
  onSave: (input: CodReceiptInput, image?: File) => void;
}) {
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<
    CodReceiptFormValues,
    unknown,
    { input: CodReceiptInput; image?: File }
  >({
    resolver: zodResolver(createCodReceiptFormSchema(remaining)),
    defaultValues: {
      cashAmount: '',
      feeDeducted: '0',
      bankReference: '',
      evidence: '',
      evidenceImage: undefined,
    },
  });

  const setEvidenceImage = (file?: File) => {
    setValue('evidenceImage', file);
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
    setEvidenceImage,
    error,
    handleSubmit: onSubmit,
  };
}
