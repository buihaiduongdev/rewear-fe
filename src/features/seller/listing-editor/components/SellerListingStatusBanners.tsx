'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export function SellerListingStatusBanners({
  moderationReason,
  error,
  message,
}: {
  moderationReason?: string | null;
  error: string;
  message: string;
}) {
  return (
    <>
      {moderationReason && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-[8px] border border-red-200 bg-red-50 p-4 text-sm text-[#BA1A1A]"
        >
          <AlertTriangle
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <strong className="font-semibold">Moderation reason</strong>
            <span className="mt-1 block">{moderationReason}</span>
          </div>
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
