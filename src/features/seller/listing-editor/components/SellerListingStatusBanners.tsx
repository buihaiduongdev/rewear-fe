'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export function SellerListingStatusBanners({
  isPublished,
  currentStatus,
  statusLabel,
  moderationReason,
  isPendingReview,
  isLocked,
  busy,
  error,
  message,
  onCancelSubmission,
}: {
  isPublished: boolean;
  currentStatus?: string;
  statusLabel?: string;
  moderationReason?: string | null;
  isPendingReview: boolean;
  isLocked: boolean;
  busy: boolean;
  error: string;
  message: string;
  onCancelSubmission: () => void;
}) {
  return (
    <>
      {isPublished && (
        <div
          role="note"
          aria-label="Re-moderation notice"
          className="flex items-start gap-3 rounded-[8px] border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="font-semibold">
              Saving changes moves this listing to Draft
            </p>
            <p className="text-amber-900">
              This listing is currently{' '}
              {currentStatus === 'ACTIVE'
                ? 'live on the marketplace'
                : 'inactive'}
              . Submit the updated draft for review to publish it again.
            </p>
          </div>
        </div>
      )}

      {moderationReason && (
        <p role="note" className="bg-rewear-soft rounded-lg p-4 text-sm">
          <strong>Moderation reason</strong>
          <span className="mt-1 block">{moderationReason}</span>
        </p>
      )}

      {isPendingReview && (
        <button
          type="button"
          disabled={busy}
          onClick={onCancelSubmission}
          className="border-rewear-border min-h-11 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50"
        >
          Cancel submission
        </button>
      )}

      {isLocked && (
        <div
          role="note"
          className="border-rewear-border bg-rewear-soft flex items-start gap-3 rounded-[8px] border p-4 text-sm"
        >
          <AlertTriangle
            size={18}
            className="text-rewear-muted mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <p className="text-rewear-text">
            This listing is currently{' '}
            <span className="font-semibold">
              {statusLabel ?? currentStatus}
            </span>{' '}
            and cannot be edited right now.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[8px] border border-red-200 bg-red-50 p-4 text-sm font-medium text-[#BA1A1A]"
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div
          role="status"
          className="border-rewear-text bg-rewear-accent/25 text-rewear-text flex items-start gap-2.5 rounded-[8px] border p-4 text-sm font-semibold"
        >
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </>
  );
}
