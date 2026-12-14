'use client';

import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import { ExternalLink } from 'lucide-react';

export function ReceiptPreviewModal({
  payout,
  url,
  loading,
  error,
  onClose,
}: {
  payout: AdminShopPayout;
  url: string | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-w-[640px] rounded-none border p-8 shadow-xl outline-none"
      >
        <div className="space-y-5">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold">UNC bank receipt</h2>
            <p className="text-rewear-muted font-mono text-xs">
              {payout.requestId} · Ref: {payout.bankReference ?? '—'}
            </p>
          </div>
          {loading ? (
            <p role="status" className="text-rewear-muted text-sm">
              Loading receipt image…
            </p>
          ) : error ? (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          ) : url ? (
            <div className="space-y-3">
              <div className="border-rewear-border bg-rewear-soft max-h-[60vh] overflow-auto border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`UNC bank receipt for ${payout.requestId}`}
                  className="mx-auto max-h-[55vh] w-auto object-contain"
                />
              </div>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
              >
                Open full image
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <p className="text-rewear-muted text-sm">
              No receipt image attached.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
