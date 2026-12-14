'use client';

import { type FormEvent, useState } from 'react';

import type { ReturnView } from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import { useReturnLabel } from '../hooks/use-return-label';

const parcelFields = [
  { name: 'weightGrams', label: 'Weight (g)', max: 50000 },
  { name: 'lengthCm', label: 'Length (cm)', max: 200 },
  { name: 'widthCm', label: 'Width (cm)', max: 200 },
  { name: 'heightCm', label: 'Height (cm)', max: 200 },
] as const;

const fieldClass =
  'border-rewear-border min-h-11 w-full rounded-lg border px-3 font-normal';

export function ReturnLabelDialog({
  returnCase,
  onClose,
  onDone,
}: {
  returnCase: ReturnView;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const [useExisting, setUseExisting] = useState(false);
  const [inputError, setInputError] = useState('');
  const mutation = useReturnLabel(returnCase.id, onDone);

  function selectMode(existing: boolean) {
    mutation.reset();
    setInputError('');
    setUseExisting(existing);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    setInputError('');
    const instructions =
      String(form.get('instructions') ?? '').trim() || undefined;
    if (useExisting) {
      const waybillCode = String(form.get('waybillCode') ?? '').trim();
      if (!waybillCode) {
        setInputError('Enter the existing waybill or tracking code.');
        return;
      }
      mutation.mutate({ waybillCode, instructions });
      return;
    }
    for (const { name, label, max } of parcelFields) {
      const rawValue = String(form.get(name) ?? '').trim();
      const value = Number(rawValue);
      if (!/^\d+$/.test(rawValue) || value < 1 || value > max) {
        setInputError(`${label} must be a whole number between 1 and ${max}.`);
        return;
      }
    }
    mutation.mutate({
      parcel: {
        weightGrams: Number(form.get('weightGrams')),
        lengthCm: Number(form.get('lengthCm')),
        widthCm: Number(form.get('widthCm')),
        heightCm: Number(form.get('heightCm')),
      },
      instructions,
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !mutation.isPending && onClose()}
    >
      <DialogContent className="border-rewear-border max-h-[90dvh] overflow-y-auto rounded-lg border p-6 sm:max-w-lg">
        <DialogTitle>Issue return shipping label</DialogTitle>
        <DialogDescription>
          The buyer can view the waybill and handover deadline once the label is
          issued.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <fieldset className="space-y-4" disabled={mutation.isPending}>
            <legend className="mb-2 font-semibold">Return label source</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="border-rewear-border flex min-h-11 items-center gap-2 rounded-lg border px-3">
                <input
                  type="radio"
                  name="source"
                  checked={!useExisting}
                  onChange={() => selectMode(false)}
                />
                Create with GHN
              </label>
              <label className="border-rewear-border flex min-h-11 items-center gap-2 rounded-lg border px-3">
                <input
                  type="radio"
                  name="source"
                  checked={useExisting}
                  onChange={() => selectMode(true)}
                />
                Use existing waybill
              </label>
            </div>
            {useExisting ? (
              <label className="grid gap-1.5 font-semibold">
                Waybill / tracking code
                <input
                  name="waybillCode"
                  required
                  pattern=".*\S.*"
                  maxLength={128}
                  className={fieldClass}
                />
              </label>
            ) : (
              <>
                <p className="text-rewear-muted text-xs">
                  GHN uses the original shipment to send the parcel from the
                  buyer back to the shop. If a booking fails, retry here to
                  recover any tracking code already issued.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {parcelFields.map(({ name, label }) => (
                    <label key={name} className="grid gap-1.5 font-semibold">
                      {label}
                      <input
                        name={name}
                        inputMode="numeric"
                        required
                        className={fieldClass}
                      />
                    </label>
                  ))}
                </div>
              </>
            )}
            <label className="grid gap-1.5 font-semibold">
              Instructions
              <textarea
                name="instructions"
                rows={2}
                maxLength={1000}
                defaultValue="Prepaid return label; hand over parcel within 5 days."
                className="border-rewear-border rounded-lg border px-3 py-2 font-normal"
              />
            </label>
          </fieldset>
          {(inputError || mutation.isError) && (
            <p role="alert" className="text-xs text-[#BA1A1A]">
              {inputError || getApiErrorMessage(mutation.error)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="border-rewear-border min-h-11 rounded-lg border px-4 font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 font-semibold disabled:opacity-50"
            >
              {mutation.isPending
                ? 'Issuing…'
                : useExisting
                  ? 'Issue label'
                  : 'Create GHN waybill'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
