'use client';

import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import { DisputeCaseDrawer } from '@/modules/disputes/components/DisputeCaseDrawer';
import { DisputeCaseList } from '@/modules/disputes/components/DisputeCaseList';
import { AlertTriangle } from 'lucide-react';

import {
  type DisputeQueueFilter,
  useAdminDisputesPage,
} from '../hooks/use-admin-disputes-page';
import { AdminDisputeIssueCard } from './AdminDisputeIssueCard';
import { DisputeDecisionDialog } from './DisputeDecisionDialog';
import { ExtendSlaDialog } from './ExtendSlaDialog';
import { ReturnLabelDialog } from './ReturnLabelDialog';

const QUEUE_FILTER_TABS: readonly (readonly [DisputeQueueFilter, string])[] = [
  ['OPEN', 'Open'],
  ['OVERDUE', 'Overdue'],
  ['APPEALS', 'Appeals'],
  ['CLOSED', 'Closed'],
  ['ALL', 'All'],
];

export function AdminDisputesPage() {
  const {
    filter,
    selectedCaseId,
    rulingTarget,
    setRulingTarget,
    extendTarget,
    setExtendTarget,
    labelTarget,
    setLabelTarget,
    feedbackError,
    feedbackSuccess,
    queueQuery,
    detailQuery,
    filteredCases,
    refundMutation,
    carrierStatusMutation,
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
        <div className="space-y-1">
          <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
            Disputes
          </h1>
          <p className="text-rewear-muted text-sm">
            Inspect buyer and seller evidence and record final rulings.
          </p>
        </div>

        <div
          className="border-rewear-border flex gap-1 overflow-x-auto border-b"
          role="tablist"
          aria-label="Filter disputes"
        >
          {QUEUE_FILTER_TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => handleFilterChange(key)}
              className={`min-h-11 shrink-0 cursor-pointer border-b-2 px-4 text-sm font-semibold transition-colors ${
                filter === key
                  ? 'border-rewear-text text-rewear-text'
                  : 'text-rewear-muted hover:text-rewear-text border-transparent'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {feedbackError && (
          <div
            role="alert"
            className="flex items-start gap-2 bg-[#BA1A1A]/10 p-4 text-sm text-[#BA1A1A]"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}
        {feedbackSuccess && (
          <p
            role="status"
            className="bg-rewear-accent/40 text-rewear-text p-3.5 text-sm font-medium"
          >
            {feedbackSuccess}
          </p>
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
        title={selectedCaseId ? `Case #${shortId(selectedCaseId)}` : ''}
        subtitle={
          detail
            ? `Opened ${formatIctDateTime(detail.createdAt)}`
            : undefined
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
            {detail.issues.map((issue) => (
              <AdminDisputeIssueCard
                key={issue.id}
                detail={detail}
                issue={issue}
                isRefunding={refundMutation.isPending}
                isUpdatingCarrier={carrierStatusMutation.isPending}
                onDownload={handleDownload}
                onExtendSla={setExtendTarget}
                onOpenRuling={setRulingTarget}
                onIssueLabel={setLabelTarget}
                onUpdateCarrierStatus={carrierStatusMutation.mutate}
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
