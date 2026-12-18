'use client';

import { PayoutStatusBadge } from '@/modules/shop';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { Button } from '@/shared/components/ui/button';
import { formatVietnamDateTime } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/product';
import { FileImage } from 'lucide-react';

import { useAdminPayoutsPage } from '../hooks/use-admin-payouts-page';
import { PAYOUT_FILTER_TABS } from '../utils/admin-payouts.util';
import { FailPayoutModal } from './FailPayoutModal';
import { ReceiptPreviewModal } from './ReceiptPreviewModal';
import { RecordTransferModal } from './RecordTransferModal';
import { RejectPayoutModal } from './RejectPayoutModal';

export function AdminPayoutsPage() {
  const {
    filter,
    setFilter,
    filteredPayouts,
    isPending,
    isError,
    retryPayouts,
    startPayout,
    isStarting,
    transferTarget,
    setTransferTarget,
    rejectTarget,
    setRejectTarget,
    failTarget,
    setFailTarget,
    previewPayout,
    previewUrl,
    previewLoading,
    previewError,
    openReceiptPreview,
    closeReceiptPreview,
    handleTransferSuccess,
    handleRejectSuccess,
    handleFailSuccess,
  } = useAdminPayoutsPage();

  return (
    <>
      <div className="max-w-[960px] space-y-8">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Withdrawals
        </h1>

        <UnderlineTabs
          ariaLabel="Filter withdrawals by status"
          tabs={PAYOUT_FILTER_TABS}
          activeTab={filter}
          onChange={setFilter}
        />

        {isPending ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading withdrawal requests…
          </p>
        ) : isError ? (
          <div
            role="alert"
            className="border-rewear-border space-y-3 border p-6"
          >
            <p className="text-sm">Could not load withdrawal requests.</p>
            <button
              type="button"
              onClick={retryPayouts}
              className="bg-rewear-text min-h-11 px-4 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredPayouts.length === 0 ? (
          <p className="border-rewear-border text-rewear-muted border p-6 text-sm">
            No withdrawal requests in this view.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredPayouts.map((payout) => (
              <article
                key={payout.id}
                className="border-rewear-border space-y-4 border bg-white p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-sm font-semibold">
                        {payout.requestId}
                      </h2>
                      <PayoutStatusBadge status={payout.status} raw />
                    </div>
                    <p className="text-rewear-muted text-xs">
                      Shop {payout.shopId.slice(0, 8)} · Requested{' '}
                      {formatVietnamDateTime(payout.createdAt)}
                    </p>
                  </div>
                  <p className="text-2xl font-semibold tabular-nums">
                    {formatPrice(payout.amount)}
                  </p>
                </div>

                <dl className="bg-rewear-soft grid gap-3 p-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-rewear-muted">Bank &amp; account</dt>
                    <dd className="mt-1 font-semibold">
                      {payout.recipientSnapshot.bankCode} ·{' '}
                      {payout.recipientSnapshot.accountNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-rewear-muted">Recipient</dt>
                    <dd className="mt-1 font-semibold">
                      {payout.recipientSnapshot.accountName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-rewear-muted">Bank reference</dt>
                    <dd className="mt-1 font-semibold">
                      {payout.bankReference ?? '—'}
                    </dd>
                  </div>
                </dl>

                {payout.reason && (
                  <p className="text-xs text-red-700">
                    Reason: {payout.reason}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {payout.status === 'PENDING' && (
                    <>
                      <Button
                        size="sm"
                        disabled={isStarting}
                        onClick={() => startPayout(payout.id)}
                      >
                        Start processing
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRejectTarget(payout)}
                        className="text-red-700 hover:bg-red-50"
                      >
                        Reject
                      </Button>
                    </>
                  )}

                  {payout.status === 'PROCESSING' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => setTransferTarget(payout)}
                      >
                        Record completed transfer
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFailTarget(payout)}
                        className="text-red-700 hover:bg-red-50"
                      >
                        Mark failed / reconcile
                      </Button>
                    </>
                  )}

                  {(payout.transferEvidenceMediaId ||
                    payout.transferEvidenceUrl) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openReceiptPreview(payout)}
                    >
                      <FileImage size={16} aria-hidden="true" />
                      View UNC receipt
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {transferTarget && (
        <RecordTransferModal
          payout={transferTarget}
          onClose={() => setTransferTarget(null)}
          onSuccess={handleTransferSuccess}
        />
      )}

      {rejectTarget && (
        <RejectPayoutModal
          payout={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onSuccess={handleRejectSuccess}
        />
      )}

      {failTarget && (
        <FailPayoutModal
          payout={failTarget}
          onClose={() => setFailTarget(null)}
          onSuccess={handleFailSuccess}
        />
      )}

      {previewPayout && (
        <ReceiptPreviewModal
          payout={previewPayout}
          url={previewUrl}
          loading={previewLoading}
          error={previewError}
          onClose={closeReceiptPreview}
        />
      )}
    </>
  );
}
