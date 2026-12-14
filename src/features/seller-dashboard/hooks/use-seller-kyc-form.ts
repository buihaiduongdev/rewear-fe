'use client';

import { type FormEvent, useState } from 'react';

import { type ShopKycDetail, submitShopKyc } from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import { useMutation } from '@tanstack/react-query';

const CCCD_NUMBER = /^\d{12}$/;

export function useSellerKycForm({
  shopId,
  defaultDocumentNumber = '',
  canSubmit,
  onSubmitted,
}: {
  shopId: string;
  defaultDocumentNumber?: string;
  canSubmit: boolean;
  onSubmitted: (application: ShopKycDetail) => void;
}) {
  const [documentNumber, setDocumentNumber] = useState(defaultDocumentNumber);
  const [front, setFront] = useState<File | null>(null);
  const [back, setBack] = useState<File | null>(null);
  const [error, setError] = useState('');

  const submitMutation = useMutation({
    mutationFn: (input: { documentNumber: string; front: File; back: File }) =>
      submitShopKyc(
        shopId,
        { documentNumber: input.documentNumber },
        input.front,
        input.back,
      ),
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: ({ data }) => onSubmitted(data),
    onError: (cause) => setError(getApiErrorMessage(cause)),
  });

  const validNumber = CCCD_NUMBER.test(documentNumber);
  const ready = Boolean(canSubmit && validNumber && front && back);

  const selectFile = (
    file: File | null,
    select: (file: File | null) => void,
  ) => {
    const valid = !file || isImageUploadFile(file);
    select(valid ? file : null);
    setError(valid ? '' : IMAGE_UPLOAD_FILE_ERROR);
    return valid;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready || !front || !back || submitMutation.isPending) return;

    setError('');
    submitMutation.mutate({ documentNumber, front, back });
  };

  return {
    documentNumber,
    setDocumentNumber,
    setFront,
    setBack,
    error,
    submitting: submitMutation.isPending,
    ready,
    selectFile,
    handleSubmit,
  };
}
