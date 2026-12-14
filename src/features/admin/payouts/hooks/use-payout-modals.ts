'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerFailPayout,
  shopFinanceControllerRejectPayout,
  shopFinanceControllerSucceedPayout,
} from '@/shared/api/generated/shop-finance/shop-finance';
import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';
import { useMutation } from '@tanstack/react-query';

import { uploadPayoutReceipt } from '../api/upload-payout-receipt';
import { toDateTimeLocalInput } from '../utils/admin-payouts.util';

export function useRecordTransferModal({
  payout,
  onSuccess,
}: {
  payout: AdminShopPayout;
  onSuccess: () => void;
}) {
  const [bankReference, setBankReference] = useState('');
  const [transferredAt, setTransferredAt] = useState(() =>
    toDateTimeLocalInput(new Date()),
  );
  const [evidenceNote, setEvidenceNote] = useState(
    `Bank transfer to ${payout.recipientSnapshot.bankCode} ${payout.recipientSnapshot.accountNumber}`,
  );
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploadedMediaId, setUploadedMediaId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const succeedMutation = useMutation({
    mutationFn: async () => {
      let mediaId = uploadedMediaId;
      if (receiptFile && !mediaId) {
        mediaId = await uploadPayoutReceipt(receiptFile);
        setUploadedMediaId(mediaId);
      }

      return shopFinanceControllerSucceedPayout(payout.id, {
        bankCode: payout.recipientSnapshot.bankCode,
        accountNumber: payout.recipientSnapshot.accountNumber,
        accountName: payout.recipientSnapshot.accountName,
        amount: payout.amount,
        bankReference: bankReference.trim(),
        transferredAt: new Date(transferredAt).toISOString(),
        evidence: evidenceNote.trim(),
        ...(mediaId ? { transferEvidenceMediaId: mediaId } : {}),
      });
    },
    onSuccess: () => onSuccess(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!bankReference.trim()) {
      setError('Enter the bank transfer reference number.');
      return;
    }
    if (!evidenceNote.trim()) {
      setError('Enter a transfer note or reconciliation reference.');
      return;
    }
    succeedMutation.mutate();
  };

  const handleFileChange = (file: File | null) => {
    setReceiptFile(file);
    setUploadedMediaId(null);
  };

  return {
    bankReference,
    setBankReference,
    transferredAt,
    setTransferredAt,
    evidenceNote,
    setEvidenceNote,
    receiptFile,
    error,
    isPending: succeedMutation.isPending,
    handleSubmit,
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
  const [reason, setReason] = useState('');
  const [evidence, setEvidence] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      shopFinanceControllerFailPayout(payoutId, {
        reason: reason.trim(),
        evidence: evidence.trim(),
      }),
    onSuccess: () => onSuccess(),
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim() || !evidence.trim()) {
      setError('Provide both failure reason and bank evidence.');
      return;
    }
    setError(null);
    mutation.mutate();
  };

  return {
    reason,
    setReason,
    evidence,
    setEvidence,
    error,
    isPending: mutation.isPending,
    handleSubmit,
  };
}
