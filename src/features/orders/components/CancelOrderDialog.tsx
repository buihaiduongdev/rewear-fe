'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export function CancelOrderDialog({
  cancel,
  pending,
  error,
  confirmed = false,
  paymentMethod,
}: {
  confirmed?: boolean;
  paymentMethod: 'COD' | 'WALLET' | 'PAYOS';
  cancel: (onSuccess: () => void) => void;
  pending: boolean;
  error: unknown;
}) {
  const [open, setOpen] = useState(false);
  const actionLabel = confirmed ? 'Request cancellation' : 'Cancel order';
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
        <DialogTitle>
          {confirmed ? 'Request cancellation?' : 'Cancel this order?'}
        </DialogTitle>
        <DialogDescription>
          {confirmed
            ? 'You can cancel before GHN picks up the parcel. If a shipment has already been booked, the order stays active until GHN confirms the cancellation.'
            : 'This cancels the order before the seller confirms it.'}
          {paymentMethod !== 'COD' &&
            ' Once cancelled, the amount you paid goes back to your Rewear wallet and any coins used are restored.'}
          {
            ' Repeated cancellations may temporarily limit new orders across payment methods.'
          }
        </DialogDescription>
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
            disabled={pending}
            onClick={() => cancel(() => setOpen(false))}
          >
            {pending ? 'Sending…' : actionLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
