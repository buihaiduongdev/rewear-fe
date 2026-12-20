'use client';

import type { ModerationControllerFindAll200DataDataItem } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatPrice } from '@/shared/utils/product';
import { AlertTriangle } from 'lucide-react';

import { useAdminReviewListingModal } from '../hooks/use-admin-review-listing-modal';
import { AdminReviewListingActions } from './AdminReviewListingActions';
import { AdminReviewListingDetails } from './AdminReviewListingDetails';

interface AdminReviewListingModalProps {
  listing: ModerationControllerFindAll200DataDataItem | null;
  onClose: () => void;
  onModerated: (message: string) => void;
}

export function AdminReviewListingModal({
  listing,
  onClose,
  onModerated,
}: AdminReviewListingModalProps) {
  const {
    reason,
    setReason,
    actionError,
    setSelectedPhotoUrl,
    detailQuery,
    detail,
    canSuspend,
    moderateMutation,
    suspendMutation,
    moderation,
    isPendingReview,
    busy,
    galleryItems,
    activePhotoUrl,
    measurementEntries,
    handleOpenChange,
    handleApprove,
    handleReject,
    handleSuspend,
  } = useAdminReviewListingModal({ listing, onClose, onModerated });

  return (
    <Dialog open={Boolean(listing)} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="border-rewear-border bg-rewear-surface max-h-[90dvh] w-full max-w-5xl overflow-y-auto rounded-none border p-6 shadow-2xl sm:max-w-5xl md:p-8"
      >
        <div className="flex items-center justify-between pb-1">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="text-rewear-text hover:text-rewear-muted min-h-11 cursor-pointer text-sm font-semibold transition disabled:opacity-50"
          >
            Close ×
          </button>
          {moderation && (
            <span className="text-rewear-muted text-xs font-semibold">
              Review v{moderation.version}
            </span>
          )}
        </div>

        <DialogHeader className="gap-1">
          <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            {isPendingReview ? 'Review listing' : 'Listing snapshot'}
          </DialogTitle>
          <DialogDescription>
            {detail?.shop?.name ?? 'Shop'} ·{' '}
            {detail?.category?.name ?? 'Uncategorized'} ·{' '}
            {formatPrice(detail?.price ?? null)}
          </DialogDescription>
        </DialogHeader>

        {detailQuery.isError && (
          <div
            role="alert"
            className="rounded-none border border-red-200 bg-red-50 p-3 text-sm text-[#BA1A1A]"
          >
            Could not refresh full listing details. Showing queue snapshot.
          </div>
        )}

        {detail && (
          <div className="grid grid-cols-1 gap-8 pt-2 md:grid-cols-12">
            <AdminReviewListingDetails
              detail={detail}
              galleryItems={galleryItems}
              activePhotoUrl={activePhotoUrl}
              measurementEntries={measurementEntries}
              moderationReason={moderation?.reason}
              onSelectPhoto={setSelectedPhotoUrl}
              actions={
                <>
                  {actionError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-none border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-[#BA1A1A]"
                    >
                      <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                      <span>{actionError}</span>
                    </div>
                  )}

                  <AdminReviewListingActions
                    isPendingReview={isPendingReview}
                    canSuspend={canSuspend}
                    hasModeration={Boolean(moderation)}
                    isDetailPending={detailQuery.isPending}
                    isDetailError={detailQuery.isError}
                    isModerating={moderateMutation.isPending}
                    isSuspending={suspendMutation.isPending}
                    busy={busy}
                    reason={reason}
                    onReasonChange={setReason}
                    onRetryDetail={() => void detailQuery.refetch()}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onSuspend={handleSuspend}
                  />
                </>
              }
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
