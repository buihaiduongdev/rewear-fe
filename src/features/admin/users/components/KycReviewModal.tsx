'use client';

import { shortId } from '@/modules/disputes/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { FileText } from 'lucide-react';

import { useKycReviewModal } from '../hooks/use-kyc-review-modal';

export function KycReviewModal({
  applicationId,
  onClose,
  onDecided,
  onStale,
}: {
  applicationId: string;
  onClose: () => void;
  onDecided: () => Promise<void>;
  onStale: () => Promise<void>;
}) {
  const {
    outcome,
    setOutcome,
    reason,
    setReason,
    error,
    detail,
    unavailable,
    awaitingReview,
    isPending,
    isError,
    refetchDetail,
    isDeciding,
    handleDownload,
    handleSubmit,
  } = useKycReviewModal({ applicationId, onDecided });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-h-[90dvh] max-w-[600px] overflow-y-auto rounded-lg border p-8">
        <DialogTitle>Review owner KYC</DialogTitle>
        <DialogDescription>
          Check both sides of the submitted CCCD before deciding.
        </DialogDescription>
        {unavailable ? (
          <div role="alert" className="space-y-2 text-sm">
            <p>This application is no longer available for review.</p>
            <button
              type="button"
              className="min-h-11 font-semibold underline"
              onClick={() => void onStale()}
            >
              Refresh KYC queue
            </button>
          </div>
        ) : isPending ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading application…
          </p>
        ) : isError || !detail ? (
          <p role="alert" className="text-destructive text-sm">
            Could not load KYC application.{' '}
            <button
              type="button"
              className="font-semibold underline"
              onClick={refetchDetail}
            >
              Retry
            </button>
          </p>
        ) : (
          <div className="space-y-5 text-sm">
            <dl className="bg-rewear-soft grid gap-3 rounded-lg p-4 sm:grid-cols-2">
              <div>
                <dt className="text-rewear-muted text-xs">Shop ID</dt>
                <dd className="font-mono">{shortId(detail.shopId)}</dd>
              </div>
              {detail.identity && (
                <div>
                  <dt className="text-rewear-muted text-xs">CCCD number</dt>
                  <dd className="font-mono font-semibold">
                    {detail.identity.documentNumber}
                  </dd>
                </div>
              )}
            </dl>
            {detail.documents.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detail.documents.map(({ id, slot }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleDownload(id)}
                    className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold"
                  >
                    <FileText size={14} aria-hidden="true" />
                    Download {slot === 'FRONT' ? 'front' : 'back'} of CCCD
                  </button>
                ))}
              </div>
            )}
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            {awaitingReview && (
              <form
                className="border-rewear-border space-y-4 border-t pt-4"
                onSubmit={handleSubmit}
              >
                <label className="grid gap-1.5 font-semibold">
                  Decision
                  <select
                    value={outcome}
                    onChange={(event) =>
                      setOutcome(
                        event.target.value === 'APPROVED'
                          ? 'APPROVED'
                          : 'REJECTED',
                      )
                    }
                    className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
                  >
                    <option value="APPROVED">Approve KYC</option>
                    <option value="REJECTED">Reject application</option>
                  </select>
                </label>
                <label className="grid gap-1.5 font-semibold">
                  Reason shown to the seller
                  <textarea
                    required
                    minLength={3}
                    maxLength={2000}
                    rows={2}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Reason shown to the seller"
                    className="border-rewear-border rounded-lg border p-2.5 font-normal"
                  />
                </label>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="border-rewear-border min-h-11 rounded-lg border px-4 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isDeciding || reason.trim().length < 3}
                    className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 font-semibold disabled:opacity-50"
                  >
                    {isDeciding ? 'Saving…' : 'Submit decision'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
