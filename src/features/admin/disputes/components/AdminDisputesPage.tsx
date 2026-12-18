'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { formatIctDateTime, shortId } from '@/modules/disputes/api';
import { DisputeCaseDrawer } from '@/modules/disputes/components/DisputeCaseDrawer';
import { DisputeCaseList } from '@/modules/disputes/components/DisputeCaseList';
import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { PrivateImageLightboxDialog } from '@/shared/components/ui/private-receipt-preview';
import { AlertTriangle } from 'lucide-react';

import {
  type DisputeQueueFilter,
  useAdminDisputesPage,
} from '../hooks/use-admin-disputes-page';
import { AdminDisputeIssueCard } from './AdminDisputeIssueCard';
import { DisputeDecisionDialog } from './DisputeDecisionDialog';
import { ExtendSlaDialog } from './ExtendSlaDialog';
import { ReturnLabelDialog } from './ReturnLabelDialog';

const QUEUE_FILTER_TABS: readonly { key: DisputeQueueFilter; label: string }[] = [
  { key: 'OPEN', label: 'Open' },
  { key: 'OVERDUE', label: 'Overdue' },
  { key: 'APPEALS', label: 'Appeals' },
  { key: 'CLOSED', label: 'Closed' },
  { key: 'ALL', label: 'All' },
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
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Disputes
        </h1>

        <UnderlineTabs
          ariaLabel="Filter disputes"
          tabs={QUEUE_FILTER_TABS}
          activeTab={filter}
          onChange={handleFilterChange}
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
