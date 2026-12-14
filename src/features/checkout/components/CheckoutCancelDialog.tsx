'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { Dialog } from '@base-ui/react/dialog';

export function CheckoutCancelDialog({
  open,
  onOpenChange,
  cancelPending,
  cancelError,
  paymentSelectionLocked,
  onConfirmCancel,
  actionClass,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  cancelPending: boolean;
  cancelError: unknown;
  paymentSelectionLocked: boolean;
  onConfirmCancel: () => void;
  actionClass: string;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value: boolean) => {
        if (!cancelPending) onOpenChange(value);
      }}
    >
      <Dialog.Trigger className="sr-only">Cancel checkout</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="bg-rewear-surface text-rewear-text fixed bottom-0 left-0 z-50 flex w-full flex-col gap-6 p-4 outline-none md:top-1/2 md:bottom-auto md:left-1/2 md:w-[440px] md:-translate-x-1/2 md:-translate-y-1/2 md:p-6">
          <Dialog.Close
            disabled={paymentSelectionLocked}
            className="min-h-11 cursor-pointer text-left text-sm font-semibold"
          >
            Close ×
          </Dialog.Close>
          <Dialog.Title className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            Leave checkout?
          </Dialog.Title>
          <Dialog.Description>
            Cancel to release your reserved items and return to the cart.
          </Dialog.Description>
          <Dialog.Close
            disabled={paymentSelectionLocked}
            className={actionClass}
          >
            Keep checking out
          </Dialog.Close>
          <button
            className="bg-rewear-soft min-h-[52px] w-full cursor-pointer text-sm font-semibold"
            disabled={paymentSelectionLocked}
            onClick={onConfirmCancel}
          >
            {cancelPending ? 'Cancelling…' : 'Cancel checkout'}
          </button>
          {Boolean(cancelError) && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {getApiErrorMessage(cancelError)}
            </p>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
