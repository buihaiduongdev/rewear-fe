'use client';

import { PayoutStatusBadge } from '@/modules/shop';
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
        <div className="space-y-2">
          <h1 className="text-[32px] leading-tight font-semibold tracking-[-0.02em] md:text-[40px] md:leading-[46px]">
            Withdrawals
          </h1>
          <p className="text-rewear-muted text-sm">
            Review seller payout requests, upload UNC bank transfer receipts,
            and reconcile transfer outcomes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter withdrawals by status"
          className="border-rewear-border flex flex-wrap gap-2 border-b"
        >
          {PAYOUT_FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`min-h-11 px-4 text-sm font-semibold transition ${
                filter === tab.key
                  ? 'border-rewear-text text-rewear-text border-b-2'
                  : 'text-rewear-muted hover:text-rewear-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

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
                      <h2 className="font-mono text-sm font-semibold">
                        {payout.requestId}
                      </h2>
                      <PayoutStatusBadge status={payout.status} raw />
                    </div>
                    <p className="text-rewear-muted text-xs">
                      Shop {payout.shopId.slice(0, 8)} · Requested{' '}
                      {formatVietnamDateTime(payout.createdAt)}
                    </p>
                  </div>
                  <p className="font-mono text-2xl font-semibold tabular-nums">
                    {formatPrice(payout.amount)}
                  </p>
                </div>

                <dl className="bg-rewear-soft grid gap-3 p-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-rewear-muted">Bank &amp; account</dt>
                    <dd className="mt-1 font-mono font-semibold">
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
                    <dd className="mt-1 font-mono font-semibold">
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
                      <button
                        type="button"
                        disabled={isStarting}
                        onClick={() => startPayout(payout.id)}
                        className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 px-4 text-sm font-semibold disabled:opacity-50"
                      >
                        Start processing
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectTarget(payout)}
                        className="border-rewear-border min-h-11 border px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {payout.status === 'PROCESSING' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setTransferTarget(payout)}
                        className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 px-4 text-sm font-semibold"
                      >
                        Record completed transfer
                      </button>
                      <button
                        type="button"
                        onClick={() => setFailTarget(payout)}
                        className="border-rewear-border min-h-11 border px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        Mark failed / reconcile
                      </button>
                    </>
                  )}

                  {(payout.transferEvidenceMediaId ||
                    payout.transferEvidenceUrl) && (
                    <button
                      type="button"
                      onClick={() => openReceiptPreview(payout)}
                      className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-semibold"
                    >
                      <FileImage size={16} aria-hidden="true" />
                      View UNC receipt
                    </button>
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
