'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Info } from 'lucide-react';

const CANCEL_REASONS = [
  'Changed my mind',
  'Found a better price or item',
  'Wrong delivery address or payment method',
  'Ordered by mistake',
] as const;

const OTHER_REASON = 'OTHER';

export function CancelOrderDialog({
  cancel,
  pending,
  error,
  confirmed = false,
  paymentMethod,
}: {
  confirmed?: boolean;
  paymentMethod: 'COD' | 'WALLET' | 'PAYOS';
  cancel: (reason: string, onSuccess: () => void) => void;
  pending: boolean;
  error: unknown;
}) {
  const [open, setOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(
    CANCEL_REASONS[0],
  );
  const [customReason, setCustomReason] = useState('');
  const actionLabel = confirmed ? 'Request cancellation' : 'Cancel order';
  const resolvedReason =
    selectedReason === OTHER_REASON ? customReason.trim() : selectedReason;
  const canSubmit = !pending && Boolean(resolvedReason);
  const policyNote = `${
    confirmed
      ? 'You can cancel before GHN picks up the parcel. If a shipment has already been booked, the order stays active until GHN confirms the cancellation.'
      : 'This cancels the order before the seller confirms it.'
  }${
    paymentMethod !== 'COD'
      ? ' Once cancelled, the amount you paid goes back to your Rewear wallet and any coins used are restored.'
      : ''
  } Repeated cancellations may temporarily limit new orders across payment methods.`;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        className="border-rewear-border min-h-12 w-full border font-semibold transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white"
        onClick={() => setOpen(true)}
      >
        {actionLabel}
      </button>
      <DialogContent>
        <div className="flex items-center gap-2">
          <DialogTitle>
            {confirmed ? 'Request cancellation?' : 'Cancel this order?'}
          </DialogTitle>
          <span className="group relative inline-flex items-center">
            <button
              type="button"
              aria-label="Cancellation policy"
              className="text-rewear-muted hover:text-rewear-text focus-visible:text-rewear-text inline-flex size-6 cursor-help items-center justify-center rounded-full"
            >
              <Info className="size-4" aria-hidden="true" />
            </button>
            <span
              role="tooltip"
              className="bg-rewear-text pointer-events-none invisible absolute top-full left-1/2 z-50 mt-2 w-72 -translate-x-1/2 p-3 text-xs leading-5 font-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
            >
              {policyNote}
            </span>
          </span>
        </div>
        <DialogDescription className="sr-only">{policyNote}</DialogDescription>
        <fieldset className="space-y-2 text-sm">
          <legend className="text-rewear-text mb-1 font-semibold">
            Reason for cancellation
          </legend>
          {CANCEL_REASONS.map((option) => (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-2.5 py-1"
            >
              <input
                type="radio"
                name="cancel-reason"
                value={option}
                checked={selectedReason === option}
                onChange={() => setSelectedReason(option)}
                className="accent-rewear-text size-4"
              />
              <span>{option}</span>
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2.5 py-1">
            <input
              type="radio"
              name="cancel-reason"
              value={OTHER_REASON}
              checked={selectedReason === OTHER_REASON}
              onChange={() => setSelectedReason(OTHER_REASON)}
              className="accent-rewear-text size-4"
            />
            <span>Other</span>
          </label>
          {selectedReason === OTHER_REASON && (
            <input
              type="text"
              maxLength={500}
              value={customReason}
              onChange={(event) => setCustomReason(event.target.value)}
              placeholder="Enter your reason…"
              className="border-rewear-border bg-rewear-surface mt-1 w-full border px-3 py-2 text-sm outline-none focus:border-black"
            />
          )}
        </fieldset>
        {Boolean(error) && (
          <p role="alert" className="text-red-700">
            {getApiErrorMessage(error)}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="min-h-11 px-4"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Keep order
          </button>
          <button
            type="button"
            className="bg-rewear-text min-h-11 px-4 text-white disabled:opacity-50"
            disabled={!canSubmit}
            onClick={() => cancel(resolvedReason, () => setOpen(false))}
          >
            {pending ? 'Sending…' : actionLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
