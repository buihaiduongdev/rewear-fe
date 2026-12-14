'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { reportControllerCreate } from '@/shared/api/generated/violation-reports/violation-reports';
import type {
  ReportControllerCreateBodyReason as ReportReason,
  ReportControllerCreateBodyTargetType as ReportTargetType,
} from '@/shared/api/models';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useReportViolation({
  productId,
  shopId,
}: {
  productId?: string;
  shopId?: string;
}) {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;
  const addToast = useToastStore((s) => s.addToast);

  const [open, setOpen] = useState(false);
  const [targetType, setTargetType] = useState<ReportTargetType>(
    productId ? 'PRODUCT' : 'SHOP',
  );
  const [reason, setReason] = useState<ReportReason>('MISLEADING_CONTENT');
  const [description, setDescription] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const effectiveTargetType = productId ? targetType : 'SHOP';
  const targetId = effectiveTargetType === 'SHOP' ? shopId : productId;
  const reportLabel = productId ? 'Report listing / shop' : 'Report shop';
  const callbackUrl = productId
    ? `/products/${encodeURIComponent(productId)}`
    : `/shops/${encodeURIComponent(shopId ?? '')}`;

  const submitMutation = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: (idempotencyId: string) =>
      reportControllerCreate(
        {
          targetType: effectiveTargetType,
          targetId: targetId!,
          reason,
          description: description.trim(),
          mediaIds: [],
        },
        { headers: { 'Idempotency-Key': idempotencyId } },
      ),
    onSuccess: () => {
      setOpen(false);
      setDescription('');
      setRequestId(null);
      setError(null);
      addToast({
        type: 'success',
        title: 'Report submitted',
        description: 'Our moderation team will review your report shortly.',
        durationMs: 4000,
      });
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }
    const id = requestId ?? crypto.randomUUID();
    setRequestId(id);
    submitMutation.mutate(id);
  };

  const openDialog = () => {
    setError(null);
    setRequestId(null);
    setOpen(true);
  };

  const selectTarget = (type: ReportTargetType) => {
    setTargetType(type);
    setRequestId(null);
  };

  const changeReason = (value: ReportReason) => {
    setReason(value);
    setRequestId(null);
  };

  const changeDescription = (value: string) => {
    setDescription(value);
    setRequestId(null);
  };

  return {
    enabled,
    open,
    setOpen,
    openDialog,
    targetType,
    selectTarget,
    reason,
    changeReason,
    description,
    changeDescription,
    error,
    reportLabel,
    callbackUrl,
    isPending: submitMutation.isPending,
    handleSubmit,
  };
}
