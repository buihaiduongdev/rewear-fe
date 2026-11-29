'use client';

import { useState } from 'react';

import {
  type AdminPaymentRefund,
  REFUND_BANK_REFERENCE_MAX_LENGTH,
  REFUND_RESOLUTION_ACTION,
  REFUND_RESOLUTION_NOTE_MAX_LENGTH,
  REFUND_STATE,
  type RefundResolutionInput,
  refundResolutionSchema,
} from '@/modules/payment/admin-refunds-api';
import { formatPrice } from '@/shared/utils/product';
import { Dialog } from '@base-ui/react/dialog';

const inputClass =
  'border-rewear-border min-h-11 w-full border bg-white px-3 py-2 text-sm';

export function RefundReviewDialog({
  refund,
  pending,
  canResolve,
  error,
  onClose,
  onSubmit,
}: {
  refund: AdminPaymentRefund;
  pending: boolean;
  canResolve: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (input: RefundResolutionInput) => Promise<void>;
}) {
  const [action, setAction] = useState<RefundResolutionInput['action'] | ''>(
    '',
  );
  const [note, setNote] = useState('');
  const [bankReference, setBankReference] = useState('');
  const [validationError, setValidationError] = useState('');
  const requiresReview = refund.state === REFUND_STATE.REVIEW_REQUIRED;
  const manual = action === REFUND_RESOLUTION_ACTION.MANUAL_TRANSFER;
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Popup className="bg-rewear-surface fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-6 shadow-xl">
          <Dialog.Title className="text-xl font-semibold">
            {requiresReview ? 'Review late-payment refund' : 'Refund details'}
          </Dialog.Title>
          <Dialog.Description className="text-rewear-muted mt-2 text-sm">
            Review the captured payment and any existing refund before recording
            a resolution.
          </Dialog.Description>
          <dl className="border-rewear-border my-5 grid gap-3 border-y py-4 text-sm">
            <div>
              <dt className="text-rewear-muted">Refund amount</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {formatPrice(refund.amount)}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Refund reference</dt>
              <dd className="font-mono text-xs break-all">{refund.id}</dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Payment reference</dt>
              <dd className="font-mono text-xs break-all">
                {refund.paymentId}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Buyer reference</dt>
              <dd className="font-mono text-xs break-all">
                {refund.buyerId ?? 'Unavailable'}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Checkout reference</dt>
              <dd className="font-mono text-xs break-all">
                {refund.checkoutId ?? 'No checkout reference'}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Reason</dt>
              <dd>Late or invalid payment capture</dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Provider transaction</dt>
              <dd className="break-all">
                {refund.provider} · {refund.providerTransId}
              </dd>
            </div>
            <div>
              <dt className="text-rewear-muted">Status</dt>
              <dd>{refund.state}</dd>
            </div>
            {refund.resolutionMethod && (
              <div>
                <dt className="text-rewear-muted">Resolution</dt>
                <dd>{refund.resolutionMethod}</dd>
              </div>
            )}
            {refund.resolutionNote && (
              <div>
                <dt className="text-rewear-muted">Resolution note</dt>
                <dd className="break-words whitespace-pre-wrap">
                  {refund.resolutionNote}
                </dd>
              </div>
            )}
            {refund.resolvedAt && (
              <div>
                <dt className="text-rewear-muted">Resolved at</dt>
                <dd>
                  {new Date(refund.resolvedAt).toLocaleString('en-GB', {
                    timeZone: 'Asia/Ho_Chi_Minh',
                  })}
                </dd>
              </div>
            )}
          </dl>
          {requiresReview ? (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (!canResolve || pending) return;
                const result = refundResolutionSchema.safeParse({
                  action,
                  ...(note.trim() ? { note } : {}),
                  ...(manual && bankReference.trim() ? { bankReference } : {}),
                });
                if (!result.success) {
                  setValidationError(
                    result.error.issues[0]?.message ??
                      'Check the resolution details.',
                  );
                  return;
                }
                setValidationError('');
                void onSubmit(result.data);
              }}
            >
              <fieldset disabled={!canResolve || pending} className="space-y-3">
                <legend className="mb-2 font-semibold">
                  Resolution method
                </legend>
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="radio"
                    name="refund-action"
                    checked={action === REFUND_RESOLUTION_ACTION.CREDIT_WALLET}
                    onChange={() => {
                      setAction(REFUND_RESOLUTION_ACTION.CREDIT_WALLET);
                      setValidationError('');
                    }}
                  />
                  Credit test wallet
                </label>
                <p className="text-rewear-muted text-sm">
                  Credits the buyer’s SIMULATION refund wallet. This does not
                  transfer money to a bank or return money through the payment
                  provider.
                </p>
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="radio"
                    name="refund-action"
                    checked={manual}
                    onChange={() => {
                      setAction(REFUND_RESOLUTION_ACTION.MANUAL_TRANSFER);
                      setValidationError('');
                    }}
                  />
                  Record completed bank transfer
                </label>
                {manual && (
                  <>
                    <p className="text-rewear-muted text-sm">
                      Only record a transfer already completed and verified
                      outside Rewear. This form does not send money.
                    </p>
                    <label className="block space-y-2">
                      <span>Bank reference</span>
                      <input
                        className={inputClass}
                        value={bankReference}
                        maxLength={REFUND_BANK_REFERENCE_MAX_LENGTH}
                        onChange={(event) =>
                          setBankReference(event.target.value)
                        }
                      />
                    </label>
                  </>
                )}
                <label className="block space-y-2">
                  <span>Resolution note</span>
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={note}
                    maxLength={REFUND_RESOLUTION_NOTE_MAX_LENGTH}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </label>
              </fieldset>
              {(validationError || error) && (
                <p role="alert" className="text-sm text-red-700">
                  {validationError || error}
                </p>
              )}
              <button
                type="submit"
                disabled={!action || !canResolve || pending}
                className="bg-rewear-accent min-h-12 w-full px-4 text-sm font-semibold disabled:opacity-50"
              >
                {pending
                  ? 'Saving resolution…'
                  : manual
                    ? 'Record transfer completed'
                    : 'Credit test wallet'}
              </button>
            </form>
          ) : (
            <p className="text-rewear-muted text-sm">
              {refund.state === REFUND_STATE.COMPLETED
                ? 'This refund is completed. No further resolution can be recorded.'
                : 'This refund is still in reconciliation. Resolution is available only when review is required.'}
            </p>
          )}
          {refund.resolvedById && (
            <div>
              <dt className="text-rewear-muted">Resolved by</dt>
              <dd className="font-mono text-xs break-all">
                {refund.resolvedById}
              </dd>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="border-rewear-border mt-4 min-h-11 w-full border px-4 text-sm font-semibold disabled:opacity-50"
          >
            Close
          </button>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
