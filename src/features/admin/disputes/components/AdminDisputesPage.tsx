'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import {
  DISPUTE_FILTER_GROUPS,
  type DisputeCaseView,
  shortId,
} from '@/modules/disputes/api';
import { DisputeCaseDrawer } from '@/modules/disputes/components/DisputeCaseDrawer';
import { DisputeCaseList } from '@/modules/disputes/components/DisputeCaseList';
import { OrderStatusFilter } from '@/shared/components/marketplace/OrderStatusFilter';
import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';
import { SearchInput } from '@/shared/components/ui/search-input';
import { AlertTriangle } from 'lucide-react';

import { useAdminDisputesPage } from '../hooks/use-admin-disputes-page';
import { AdminDisputeIssueCard } from './AdminDisputeIssueCard';
import { DisputeDecisionDialog } from './DisputeDecisionDialog';
import { ExtendSlaDialog } from './ExtendSlaDialog';
import { ReturnLabelDialog } from './ReturnLabelDialog';

const TIMELINE_STEPS = [
  'Opened',
  'Under review',
  'Appeal',
  'Return / Refund',
  'Closed',
] as const;

function getDisputeTimelineStep(detail: DisputeCaseView): number {
  if (detail.state === 'CLOSED') return 4;
  const statuses = new Set(detail.issues.map((issue) => issue.status));
  if (statuses.has('RESOLVED_REFUND') || statuses.has('RESOLVED_NO_REFUND')) {
    return 4;
  }
  if (statuses.has('AWAITING_EXECUTION')) return 3;
  if (statuses.has('AWAITING_APPEAL') || statuses.has('APPEAL_REVIEW')) {
    return 2;
  }
  if (statuses.has('ACTIVE')) return 1;
  return 0;
}

export function AdminDisputesPage() {
  const {
    filter,
    search,
    setSearch,
    selectedCaseId,
    selectedShopName,
    rulingTarget,
    setRulingTarget,
    extendTarget,
    setExtendTarget,
    labelTarget,
    setLabelTarget,
    feedbackError,
    renderedAt,
    queueQuery,
    detailQuery,
    filteredCases,
    refundMutation,
    detail,
    handleFilterChange,
    handleSelectCase,
    evidencePreviewUrl,
    closeEvidencePreview,
    handleDownload,
    handleRulingDone,
    handleExtendDone,
    handleLabelDone,
  } = useAdminDisputesPage();

  const isQueueLoading =
    queueQuery.isPending ||
    (queueQuery.isFetching && filteredCases.length === 0);

  return (
    <AdminWorkspaceLayout activeNav="disputes" title="Disputes">
      <section className="space-y-6">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Disputes
        </h1>

        <OrderStatusFilter
          ariaLabel="Filter disputes"
          value={filter}
          onChange={handleFilterChange}
          groups={DISPUTE_FILTER_GROUPS}
          allValue="ALL"
          allLabel="All"
        />

        <SearchInput
          aria-label="Search disputes"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order code, item, or issue…"
        />

        {feedbackError && (
          <div
            role="alert"
            className="flex items-start gap-2 bg-[#BA1A1A]/10 p-4 text-sm text-[#BA1A1A]"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}

        {isQueueLoading ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading dispute queue…
          </p>
        ) : queueQuery.isError ? (
          <div
            role="alert"
            className="border-rewear-border bg-rewear-surface border p-6"
          >
            <p className="text-sm">Could not load admin disputes.</p>
            <button
              type="button"
              onClick={() => void queueQuery.refetch()}
              className="mt-3 min-h-11 text-sm font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <DisputeCaseList
            cases={filteredCases}
            selectedCaseId={selectedCaseId}
            renderedAt={renderedAt}
            showShopName
            dueField="reviewDueAt"
            duePrefix="Review due"
            emptyTitle="No disputes in this queue"
            emptyDescription="Switch filters to inspect other cases."
            onSelect={(item) => handleSelectCase(item.id)}
          />
        )}
      </section>

      <DisputeCaseDrawer
        open={Boolean(selectedCaseId)}
        title={
          selectedCaseId
            ? `Order ${detail?.orderCode ?? shortId(detail?.orderId ?? selectedCaseId)}`
            : ''
        }
        onClose={() => handleSelectCase(null)}
      >
        {detailQuery.isPending ? (
          <p role="status" className="text-rewear-muted text-sm">
            Loading dispute record…
          </p>
        ) : detailQuery.isError || !detail ? (
          <div role="alert" className="space-y-2 text-sm">
            <p>Could not load dispute detail.</p>
            <button
              type="button"
              onClick={() => void detailQuery.refetch()}
              className="min-h-11 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {(() => {
              const activeStep = getDisputeTimelineStep(detail);
              return (
                <ol
                  aria-label="Dispute progress"
                  className="border-rewear-border bg-rewear-soft/40 grid grid-cols-5 gap-2 border p-3 text-[11px]"
                >
                  {TIMELINE_STEPS.map((label, index) => {
                    const isDone = index < activeStep;
                    const isCurrent = index === activeStep;
                    return (
                      <li
                        key={label}
                        className="flex flex-col items-center gap-1.5 text-center"
                      >
                        <span
                          className={`flex size-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                            isCurrent
                              ? 'bg-rewear-accent text-rewear-text ring-rewear-text ring-1'
                              : isDone
                                ? 'bg-rewear-text text-white'
                                : 'border-rewear-border text-rewear-muted border bg-white'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span
                          className={
                            isCurrent || isDone
                              ? 'text-rewear-text font-semibold'
                              : 'text-rewear-muted'
                          }
                        >
                          {label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              );
            })()}
            {detail.issues.map((issue) => (
              <AdminDisputeIssueCard
                key={issue.id}
                detail={detail}
                issue={issue}
                renderedAt={renderedAt}
                shopName={selectedShopName}
                isRefunding={refundMutation.isPending}
                onDownload={handleDownload}
                onOpenRuling={setRulingTarget}
                onIssueLabel={setLabelTarget}
                onExecuteRefund={refundMutation.mutate}
              />
            ))}
          </div>
        )}
      </DisputeCaseDrawer>

      {rulingTarget && (
        <DisputeDecisionDialog
          target={rulingTarget}
          onClose={() => setRulingTarget(null)}
          onDone={handleRulingDone}
        />
      )}

      {extendTarget && (
        <ExtendSlaDialog
          issue={extendTarget}
          onClose={() => setExtendTarget(null)}
          onDone={handleExtendDone}
        />
      )}

      {labelTarget && (
        <ReturnLabelDialog
          returnCase={labelTarget}
          onClose={() => setLabelTarget(null)}
          onDone={handleLabelDone}
        />
      )}

      <PrivateImageLightboxDialog
        url={evidencePreviewUrl}
        title="Dispute evidence"
        description="Private dispute evidence image"
        onClose={closeEvidencePreview}
      />
    </AdminWorkspaceLayout>
  );
}
