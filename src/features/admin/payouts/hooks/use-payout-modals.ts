'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerFailPayout,
  shopFinanceControllerRejectPayout,
  shopFinanceControllerSucceedPayout,
} from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { uploadPayoutReceipt } from '../api/upload-payout-receipt';
import { toDateTimeLocalInput } from '../utils/admin-payouts.util';

const recordTransferSchema = z.object({
  bankReference: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Enter the bank transfer reference number.',
    }),
  transferredAt: z.string().min(1, 'Enter the transfer date & time.'),
  evidenceNote: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Enter a transfer note or reconciliation reference.',
    }),
  receiptFile: z.custom<File | null>().nullable(),
});

type RecordTransferFormValues = z.input<typeof recordTransferSchema>;

const failPayoutSchema = z.object({
  reason: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Provide both failure reason and bank evidence.',
    }),
  evidence: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Provide both failure reason and bank evidence.',
    }),
});

type FailPayoutFormValues = z.input<typeof failPayoutSchema>;

export function useRecordTransferModal({
  payout,
  onSuccess,
}: {
  payout: AdminShopPayout;
  onSuccess: () => void;
}) {
  const [uploadedMediaId, setUploadedMediaId] = useState<string | null>(null);
  const [initialTransferredAt] = useState(() =>
    toDateTimeLocalInput(new Date()),
  );

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<
    RecordTransferFormValues,
    unknown,
    z.output<typeof recordTransferSchema>
  >({
    resolver: zodResolver(recordTransferSchema),
    defaultValues: {
      bankReference: '',
      transferredAt: initialTransferredAt,
      evidenceNote: `Bank transfer to ${payout.recipientSnapshot.bankCode} ${payout.recipientSnapshot.accountNumber}`,
      receiptFile: null,
    },
  });

  const receiptFile = useWatch({ control, name: 'receiptFile' });

  const succeedMutation = useMutation({
    mutationFn: async (values: z.output<typeof recordTransferSchema>) => {
      let mediaId = uploadedMediaId;
      if (values.receiptFile && !mediaId) {
        mediaId = await uploadPayoutReceipt(values.receiptFile);
        setUploadedMediaId(mediaId);
      }

      return shopFinanceControllerSucceedPayout(payout.id, {
        bankCode: payout.recipientSnapshot.bankCode,
        accountNumber: payout.recipientSnapshot.accountNumber,
        accountName: payout.recipientSnapshot.accountName,
        amount: payout.amount,
        bankReference: values.bankReference,
        transferredAt: new Date(values.transferredAt).toISOString(),
        evidence: values.evidenceNote,
        ...(mediaId ? { transferEvidenceMediaId: mediaId } : {}),
      });
    },
    onSuccess: () => onSuccess(),
  });

  const onSubmit = handleSubmit((values) => {
    succeedMutation.mutate(values);
  });

  const handleFileChange = (file: File | null) => {
    setValue('receiptFile', file);
    setUploadedMediaId(null);
  };

  const error =
    errors.bankReference?.message ??
    errors.transferredAt?.message ??
    errors.evidenceNote?.message ??
    (succeedMutation.error ? getApiErrorMessage(succeedMutation.error) : null);

  return {
    register,
    receiptFile,
    error,
    isPending: succeedMutation.isPending,
    handleSubmit: onSubmit,
    handleFileChange,
  };
}

export function useRejectPayoutModal({
  payoutId,
  onSuccess,
}: {
  payoutId: string;
  onSuccess: () => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      shopFinanceControllerRejectPayout(payoutId, { reason: reason.trim() }),
    onSuccess: () => onSuccess(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Enter a reason for rejecting this payout.');
      return;
    }
    setError(null);
    mutation.mutate();
  };

  return {
    reason,
    setReason,
    error,
    isPending: mutation.isPending,
    handleSubmit,
  };
}

export function useFailPayoutModal({
  payoutId,
  onSuccess,
}: {
  payoutId: string;
  onSuccess: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FailPayoutFormValues, unknown, z.output<typeof failPayoutSchema>>(
    {
      resolver: zodResolver(failPayoutSchema),
      defaultValues: {
        reason: '',
        evidence: '',
      },
    },
  );

  const mutation = useMutation({
    mutationFn: (values: z.output<typeof failPayoutSchema>) =>
      shopFinanceControllerFailPayout(payoutId, {
        reason: values.reason,
        evidence: values.evidence,
      }),
    onSuccess: () => onSuccess(),
  });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values);
  });

  const error =
    errors.reason?.message ??
    errors.evidence?.message ??
    (mutation.error ? getApiErrorMessage(mutation.error) : null);

  return {
    register,
    error,
    isPending: mutation.isPending,
    handleSubmit: onSubmit,
  };
}
