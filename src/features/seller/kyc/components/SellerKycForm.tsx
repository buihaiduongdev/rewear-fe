'use client';

import type { ShopKycDetail } from '@/modules/kyc/api';
import { IMAGE_UPLOAD_MIME_TYPES } from '@/shared/api/media-upload';

import { useSellerKycForm } from '../hooks/use-seller-kyc-form';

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
  const { register, error, submitting, ready, selectFile, handleSubmit } =
    useSellerKycForm({
      shopId,
      defaultDocumentNumber,
      canSubmit,
      onSubmitted,
    });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <fieldset disabled={submitting} className="space-y-4">
        <label className="grid gap-1 text-sm font-semibold">
          CCCD number
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            {...register('documentNumber', {
              onChange: (e) => {
                e.target.value = e.target.value.trim();
              },
            })}
            className="border-rewear-border min-h-11 rounded-lg border px-3 font-normal"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              { field: 'front', label: 'Front of CCCD' },
              { field: 'back', label: 'Back of CCCD' },
            ] as const
          ).map(({ field, label }) => (
            <label key={field} className="grid gap-1 text-sm font-semibold">
              {label}
              <input
                type="file"
                accept={IMAGE_UPLOAD_MIME_TYPES.join(',')}
                onChange={(event) => {
                  if (
                    !selectFile(field, event.currentTarget.files?.[0] ?? null)
                  )
                    event.currentTarget.value = '';
                }}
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
