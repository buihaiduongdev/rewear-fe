'use client';

import { IMAGE_UPLOAD_MIME_TYPES } from '@/shared/api/media-upload';
import type { CodControllerRecordReceiptBody as CodReceiptInput } from '@/shared/api/models';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { MediaPickerField } from '@/shared/components/ui/media-picker-field';
import { Textarea } from '@/shared/components/ui/textarea';

import { useReceiptForm } from '../hooks/use-receipt-form';

export function ReceiptForm({
  orderCode,
  remaining,
  isPending,
  serverError,
  onCancel,
  onSave,
}: {
  orderCode: string;
  remaining: number;
  isPending: boolean;
  serverError: Error | null;
  onCancel: () => void;
  onSave: (input: CodReceiptInput, image?: File) => void;
}) {
  const {
    register,
    evidenceImage,
    setEvidenceImage,
    fillFullBalance,
    error,
    handleSubmit,
  } = useReceiptForm({
    orderCode,
    remaining,
    isPending,
    serverError,
    onSave,
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <fieldset disabled={isPending} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Cash received (VND)
            <Input
              className="min-h-10"
              inputMode="numeric"
              {...register('cashAmount')}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Carrier fee deducted (VND)
            <Input
              className="min-h-10"
              inputMode="numeric"
              {...register('feeDeducted')}
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          Bank reference
          <Input
            className="min-h-10"
            maxLength={200}
            {...register('bankReference')}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Evidence
          <Textarea maxLength={2000} {...register('evidence')} />
        </label>
        <MediaPickerField
          id="cod-receipt-evidence-image"
          label="Evidence image (optional)"
          accept={IMAGE_UPLOAD_MIME_TYPES.join(',')}
          multiple={false}
          files={evidenceImage ? [evidenceImage] : []}
          buttonLabel="Choose evidence image"
          onFilesChange={(next) => {
            const file = next[0];
            setEvidenceImage(file?.name ? file : undefined);
          }}
          onRemoveFile={() => setEvidenceImage(undefined)}
        />
      </fieldset>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={fillFullBalance}
        >
          Fill full balance
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving receipt…' : 'Save receipt'}
          </Button>
        </div>
      </div>
    </form>
  );
}
