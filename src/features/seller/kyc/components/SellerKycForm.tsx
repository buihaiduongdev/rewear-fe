'use client';

import type { ShopKycDetail } from '@/modules/kyc/api';
import { IMAGE_UPLOAD_MIME_TYPES } from '@/shared/api/media-upload';
import { MediaPickerField } from '@/shared/components/ui/media-picker-field';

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
  const {
    register,
    front,
    back,
    fieldErrors,
    error,
    submitting,
    ready,
    selectFile,
    handleSubmit,
  } = useSellerKycForm({
    shopId,
    defaultDocumentNumber,
    canSubmit,
    onSubmitted,
  });

  const files = { front, back };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <fieldset disabled={submitting} className="space-y-4">
        <div className="grid gap-1">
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
          {fieldErrors.documentNumber && (
            <p role="alert" className="text-destructive text-xs">
              {fieldErrors.documentNumber}
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              { field: 'front', label: 'Front of CCCD' },
              { field: 'back', label: 'Back of CCCD' },
            ] as const
          ).map(({ field, label }) => {
            const selected = files[field];
            return (
              <div key={field} className="grid gap-1">
                <MediaPickerField
                  id={`kyc-${field}`}
                  label={label}
                  labelClassName="text-sm font-semibold"
                  accept={IMAGE_UPLOAD_MIME_TYPES.join(',')}
                  multiple={false}
                  files={selected ? [selected] : []}
                  buttonLabel={`Choose ${field} photo`}
                  onFilesChange={(next) => {
                    selectFile(field, next[0] ?? null);
                  }}
                  onRemoveFile={() => selectFile(field, null)}
                />
                {fieldErrors[field] && (
                  <p role="alert" className="text-destructive text-xs">
                    {fieldErrors[field]}
                  </p>
                )}
              </div>
            );
          })}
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
