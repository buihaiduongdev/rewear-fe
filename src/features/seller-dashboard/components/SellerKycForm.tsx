'use client';

import { type FormEvent, useState } from 'react';

import { type ShopKycDetail, submitShopKyc } from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  IMAGE_UPLOAD_MIME_TYPES,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import { useMutation } from '@tanstack/react-query';

const CCCD_NUMBER = /^\d{12}$/;

export function SellerKycForm({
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
  const submitting = submitMutation.isPending;
  const validNumber = CCCD_NUMBER.test(documentNumber);
  const ready = canSubmit && validNumber && front && back;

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
    if (!ready || submitMutation.isPending) return;

    setError('');
    submitMutation.mutate({ documentNumber, front, back });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset disabled={submitting} className="space-y-4">
        <label className="grid gap-1 text-sm font-semibold">
          CCCD number
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            pattern="[0-9]{12}"
            value={documentNumber}
            onChange={(e) => setDocumentNumber(e.target.value.trim())}
            required
            className="border-rewear-border min-h-11 rounded-lg border px-3 font-normal"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              { label: 'Front of CCCD', select: setFront },
              { label: 'Back of CCCD', select: setBack },
            ] as const
          ).map(({ label, select }) => (
            <label key={label} className="grid gap-1 text-sm font-semibold">
              {label}
              <input
                type="file"
                accept={IMAGE_UPLOAD_MIME_TYPES.join(',')}
                onChange={(event) => {
                  if (
                    !selectFile(event.currentTarget.files?.[0] ?? null, select)
                  )
                    event.currentTarget.value = '';
                }}
                required
                className="border-rewear-border min-h-11 w-full rounded-lg border p-2 font-normal"
              />
            </label>
          ))}
        </div>
        <p className="text-rewear-muted text-xs">
          JPG, PNG, WebP or AVIF. Both photos are private.
        </p>
      </fieldset>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!ready || submitting}
        className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
      >
        {submitting ? 'Submitting…' : 'Submit KYC'}
      </button>
    </form>
  );
}
