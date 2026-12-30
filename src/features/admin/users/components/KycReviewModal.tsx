'use client';

import { shortId } from '@/modules/disputes/api';
import { getAdminKycDocumentUrl } from '@/modules/kyc/api';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { PrivateReceiptPreview } from '@/shared/components/ui/private-receipt-preview';
import { Select } from '@/shared/components/ui/select';
import { FileText, ShieldCheck } from 'lucide-react';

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
    register,
    outcome,
    isSubmitDisabled,
    error,
    detail,
    unavailable,
    awaitingReview,
    isPending,
    isError,
    refetchDetail,
    isDeciding,
    handleSubmit,
  } = useKycReviewModal({ applicationId, onDecided });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="border-rewear-border max-h-[90dvh] max-w-[600px] overflow-y-auto rounded-none border p-8"
      >
        <DialogTitle>Review owner KYC</DialogTitle>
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
            <dl className="bg-rewear-soft grid gap-3 rounded-none p-4 sm:grid-cols-2">
              <div>
                <dt className="text-rewear-muted text-xs">Shop ID</dt>
                <dd className="">{shortId(detail.shopId)}</dd>
              </div>
              {detail.identity && (
                <div>
                  <dt className="text-rewear-muted text-xs">CCCD number</dt>
                  <dd className="font-semibold">
                    {detail.identity.documentNumber}
                  </dd>
                </div>
              )}
            </dl>
            {detail.documents.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {detail.documents.map(({ id, slot }) => (
                  <div key={id} className="space-y-1">
                    <PrivateReceiptPreview
                      label={`View ${slot === 'FRONT' ? 'front' : 'back'} of CCCD`}
                      description="Private KYC document"
                      className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 rounded-none border px-3 text-xs font-semibold"
                      icon={<FileText size={14} aria-hidden="true" />}
                      getUrl={() => getAdminKycDocumentUrl(id)}
                    />
                  </div>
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
                noValidate
              >
                <label className="grid gap-1.5 font-semibold">
                  Decision
                  <Select
                    icon={<ShieldCheck size={14} aria-hidden="true" />}
                    {...register('outcome')}
                    className="rounded-none bg-white font-normal"
                  >
                    <option value="APPROVED">Approve KYC</option>
                    <option value="REJECTED">Reject application</option>
                  </Select>
                </label>
                {outcome === 'REJECTED' && (
                  <label className="grid gap-1.5 font-semibold">
                    Reason shown to the seller
                    <textarea
                      maxLength={2000}
                      rows={2}
                      {...register('reason')}
                      placeholder="Reason shown to the seller"
                      className="border-rewear-border rounded-none border p-2.5 font-normal"
                    />
                  </label>
                )}
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="border-rewear-border min-h-11 rounded-none border px-4 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitDisabled}
                    className="bg-rewear-accent text-rewear-text min-h-11 rounded-none px-5 font-semibold disabled:opacity-50"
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
