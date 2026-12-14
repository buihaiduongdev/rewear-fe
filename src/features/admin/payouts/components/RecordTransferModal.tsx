'use client';

import type { ShopFinanceControllerAdminViewPayouts200DataPayoutsItem as AdminShopPayout } from '@/shared/api/models';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';
import { Upload } from 'lucide-react';

import { useRecordTransferModal } from '../hooks/use-payout-modals';

export function RecordTransferModal({
  payout,
  onClose,
  onSuccess,
}: {
  payout: AdminShopPayout;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const {
    bankReference,
    setBankReference,
    transferredAt,
    setTransferredAt,
    evidenceNote,
    setEvidenceNote,
    receiptFile,
    error,
    isPending,
    handleSubmit,
    handleFileChange,
  } = useRecordTransferModal({ payout, onSuccess });

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border max-h-[90dvh] max-w-[560px] overflow-y-auto rounded-none border p-8 shadow-xl outline-none"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted text-sm font-semibold"
          >
            Close ×
          </button>

          <div className="space-y-1">
            <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Record completed transfer
            </h2>
            <p className="text-rewear-muted font-mono text-sm">
              {payout.requestId} · {formatPrice(payout.amount)} →{' '}
              {payout.recipientSnapshot.bankCode}{' '}
              {payout.recipientSnapshot.accountNumber} (
              {payout.recipientSnapshot.accountName})
            </p>
          </div>

          <div className="space-y-3">
            <div className="bg-rewear-soft space-y-1 p-3.5">
              <label
                htmlFor="payout-bank-ref"
                className="text-rewear-muted block text-xs font-semibold"
              >
                Bank reference / transaction code
              </label>
              <input
                id="payout-bank-ref"
                type="text"
                required
                placeholder="FT26112600012345"
                value={bankReference}
                onChange={(e) => setBankReference(e.target.value)}
                className="w-full bg-transparent font-mono text-sm font-semibold outline-none"
              />
            </div>

            <div className="bg-rewear-soft space-y-1 p-3.5">
              <label
                htmlFor="payout-transferred-at"
                className="text-rewear-muted block text-xs font-semibold"
              >
                Transfer date &amp; time
              </label>
              <input
                id="payout-transferred-at"
                type="datetime-local"
                required
                value={transferredAt}
                onChange={(e) => setTransferredAt(e.target.value)}
                className="w-full bg-transparent text-sm font-semibold outline-none"
              />
            </div>

            <div className="bg-rewear-soft space-y-1 p-3.5">
              <label
                htmlFor="payout-evidence"
                className="text-rewear-muted block text-xs font-semibold"
              >
                Transfer evidence note
              </label>
              <textarea
                id="payout-evidence"
                rows={2}
                required
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                className="w-full resize-none bg-transparent text-sm outline-none"
              />
            </div>

            <div className="border-rewear-border space-y-2 border border-dashed p-4">
              <label
                htmlFor="payout-receipt-file"
                className="flex cursor-pointer items-center gap-2 text-sm font-semibold"
              >
                <Upload size={16} aria-hidden="true" />
                <span>Upload UNC bank receipt image</span>
              </label>
              <input
                id="payout-receipt-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="text-rewear-muted block w-full text-xs"
              />
              {receiptFile && (
                <p className="text-rewear-text text-xs font-medium">
                  Selected: {receiptFile.name} (
                  {Math.max(1, Math.round(receiptFile.size / 1024))} KB)
                </p>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 h-12 w-full text-sm font-semibold transition disabled:opacity-50"
          >
            {isPending ? 'Confirming transfer…' : 'Confirm transfer'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
