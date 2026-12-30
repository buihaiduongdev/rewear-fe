'use client';

import type { ReturnView } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import { useReturnLabel } from '../hooks/use-return-label';

const fieldClass =
  'border-rewear-border focus:border-rewear-text min-h-10 w-full rounded-none border px-3 text-sm font-normal outline-none';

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
      <DialogContent className="border-rewear-border max-h-[90dvh] overflow-y-auto rounded-none border p-6 sm:max-w-[460px]">
        <DialogTitle>Book return carrier</DialogTitle>
        <DialogDescription className="sr-only">
          Book a GHN return pickup or attach an existing waybill code.
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <fieldset className="space-y-4" disabled={isPending}>
            <legend className="mb-1.5 text-xs font-semibold">
              Return shipping method
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex min-h-10 cursor-pointer items-center gap-2 border px-3 text-xs font-semibold transition ${
                  !useExisting
                    ? 'border-rewear-text bg-rewear-soft text-rewear-text'
                    : 'border-rewear-border text-rewear-muted bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="source"
                  checked={!useExisting}
                  onChange={() => selectMode(false)}
                />
                Create with GHN
              </label>
              <label
                className={`flex min-h-10 cursor-pointer items-center gap-2 border px-3 text-xs font-semibold transition ${
                  useExisting
                    ? 'border-rewear-text bg-rewear-soft text-rewear-text'
                    : 'border-rewear-border text-rewear-muted bg-white'
                }`}
              >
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
              <label className="grid gap-1.5 text-xs font-semibold">
                Waybill / tracking code
                <input
                  maxLength={128}
                  className={fieldClass}
                  {...register('waybillCode')}
                />
              </label>
            ) : (
              <p className="border-rewear-border bg-rewear-soft/60 text-rewear-muted border px-3 py-2 text-xs leading-5">
                Reuses the original shipment&apos;s parcel dimensions and
                reverses pickup/delivery addresses (Buyer → Shop).
              </p>
            )}
            <label className="grid gap-1.5 text-xs font-semibold">
              Instructions
              <textarea
                rows={2}
                maxLength={1000}
                className="border-rewear-border focus:border-rewear-text rounded-none border px-3 py-2 text-sm font-normal outline-none"
                {...register('instructions')}
              />
            </label>
          </fieldset>
          {error && (
            <p role="alert" className="text-xs text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="border-rewear-border min-h-10 cursor-pointer rounded-none border px-4 text-sm font-semibold disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer rounded-none px-5 text-sm font-semibold disabled:opacity-50"
            >
              {isPending
                ? 'Booking…'
                : useExisting
                  ? 'Save waybill'
                  : 'Book carrier'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
