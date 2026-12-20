'use client';

import type { ReturnView } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import {
  RETURN_PARCEL_FIELDS,
  useReturnLabel,
} from '../hooks/use-return-label';

const fieldClass =
  'border-rewear-border min-h-11 w-full rounded-none border px-3 font-normal';

export function ReturnLabelDialog({
  returnCase,
  onClose,
  onDone,
}: {
  returnCase: ReturnView;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const { register, useExisting, selectMode, error, isPending, handleSubmit } =
    useReturnLabel(returnCase.id, onDone);

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="border-rewear-border max-h-[90dvh] overflow-y-auto rounded-none border p-6 sm:max-w-lg">
        <DialogTitle>Issue return shipping label</DialogTitle>
        <DialogDescription>
          The buyer can view the waybill and handover deadline once the label is
          issued.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <fieldset className="space-y-4" disabled={isPending}>
            <legend className="mb-2 font-semibold">Return label source</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="border-rewear-border flex min-h-11 items-center gap-2 rounded-none border px-3">
                <input
                  type="radio"
                  name="source"
                  checked={!useExisting}
                  onChange={() => selectMode(false)}
                />
                Create with GHN
              </label>
              <label className="border-rewear-border flex min-h-11 items-center gap-2 rounded-none border px-3">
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
                  maxLength={128}
                  className={fieldClass}
                  {...register('waybillCode')}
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
                  {RETURN_PARCEL_FIELDS.map(({ name, label }) => (
                    <label key={name} className="grid gap-1.5 font-semibold">
                      {label}
                      <input
                        inputMode="numeric"
                        className={fieldClass}
                        {...register(name)}
                      />
                    </label>
                  ))}
                </div>
              </>
            )}
            <label className="grid gap-1.5 font-semibold">
              Instructions
              <textarea
                rows={2}
                maxLength={1000}
                className="border-rewear-border rounded-none border px-3 py-2 font-normal"
                {...register('instructions')}
              />
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="text-xs text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-rewear-border min-h-11 rounded-none border px-4 font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-none px-5 font-semibold disabled:opacity-50"
            >
              {isPending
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
