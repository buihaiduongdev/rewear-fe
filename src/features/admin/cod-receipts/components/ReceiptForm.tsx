'use client';

import { type FormEvent, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CodControllerRecordReceiptBody as CodReceiptInput } from '@/shared/api/models';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Textarea } from '@/shared/components/ui/textarea';

import { parseCodReceiptForm } from '../utils/parse-cod-receipt-form';

export function ReceiptForm({
  remaining,
  isPending,
  serverError,
  onCancel,
  onSave,
}: {
  remaining: number;
  isPending: boolean;
  serverError: Error | null;
  onCancel: () => void;
  onSave: (input: CodReceiptInput, image?: File) => void;
}) {
  const [validationError, setValidationError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    const result = parseCodReceiptForm(
      new FormData(event.currentTarget),
      remaining,
    );
    if (!result.ok) {
      setValidationError(result.error);
      return;
    }
    setValidationError('');
    onSave(result.input, result.image);
  }

  const error =
    validationError || (serverError && getApiErrorMessage(serverError));

  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset disabled={isPending} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Cash received (VND)
            <Input
              className="min-h-10"
              name="cashAmount"
              inputMode="numeric"
              required
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Carrier fee deducted (VND)
            <Input
              className="min-h-10"
              name="feeDeducted"
              inputMode="numeric"
              defaultValue="0"
              required
            />
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          Bank reference
          <Input
            className="min-h-10"
            name="bankReference"
            maxLength={200}
            required
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Evidence
          <Textarea name="evidence" maxLength={2000} required />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Evidence image (optional)
          <Input
            name="evidenceImage"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
          />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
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
    </form>
  );
}
