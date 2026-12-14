'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import {
  DISPUTE_KIND_LABELS,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';
import { AlertTriangle, Clock, Scale } from 'lucide-react';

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
  ['OVERDUE', 'SLA Overdue'],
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
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em]">
              Dispute adjudication
            </h1>
            <p className="text-rewear-muted mt-1 text-sm">
              Inspect buyer and seller evidence, enforce review SLAs, and record
              final rulings.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist">
            {QUEUE_FILTER_TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => handleFilterChange(key)}
                className={`min-h-11 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                  filter === key
                    ? 'bg-rewear-text text-white'
                    : 'bg-rewear-soft text-rewear-text hover:bg-rewear-border/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {feedbackError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-[#BA1A1A]/10 p-4 text-sm text-[#BA1A1A]"
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}
        {feedbackSuccess && (
          <p
            role="status"
            className="bg-rewear-accent/40 text-rewear-text rounded-lg p-3.5 text-sm font-medium"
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
            className="border-rewear-border rounded-lg border bg-white p-6"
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
          <div className="grid gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
            {/* Queue List */}
            <div className="space-y-3">
              {filteredCases.length === 0 ? (
                <div className="border-rewear-border rounded-lg border bg-white p-6 text-sm">
                  <p className="font-semibold">No disputes in this queue</p>
                  <p className="text-rewear-muted mt-1 text-xs">
                    Switch filters to inspect other cases.
                  </p>
                </div>
              ) : (
                filteredCases.map((item) => {
                  const first = item.issues[0];
                  const overdue = item.issues.some((i) => i.reviewOverdue);
                  const hasAppeal = item.issues.some(
                    (i) => i.status === 'APPEAL_REVIEW',
                  );
                  const active = selectedCaseId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectCase(item.id)}
                      className={`w-full rounded-lg border p-4 text-left transition-colors ${
                        active
                          ? 'border-rewear-text bg-white'
                          : 'border-rewear-border hover:bg-rewear-soft/50 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold">
                          CASE #{shortId(item.id)}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                            overdue
                              ? 'bg-[#BA1A1A] text-white'
                              : hasAppeal
                                ? 'bg-rewear-accent text-rewear-text'
                                : 'bg-rewear-soft text-rewear-muted'
                          }`}
                        >
                          {overdue
                            ? 'Overdue SLA'
                            : hasAppeal
                              ? 'Appeal'
                              : item.state}
                        </span>
                      </div>
                      {first && (
                        <>
                          <p className="mt-2 text-sm font-semibold">
                            {first.productTitle ??
                              DISPUTE_KIND_LABELS[first.kind]}
                          </p>
                          <p className="text-rewear-muted mt-1 line-clamp-2 text-xs">
                            {first.description}
                          </p>
                          <p className="text-rewear-muted mt-2 flex items-center gap-1 font-mono text-[11px]">
                            <Clock size={12} />
                            SLA: {formatIctDateTime(first.reviewDueAt)}
                          </p>
                        </>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Detail & Decision Workspace */}
            <div className="border-rewear-border rounded-lg border bg-white p-6">
              {!selectedCaseId ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Scale size={28} className="text-rewear-muted" />
                  <p className="mt-3 font-semibold">
                    Select a dispute to review
                  </p>
                  <p className="text-rewear-muted mt-1 text-sm">
                    Choose a case from the queue to inspect both parties&apos;
                    evidence and issue a ruling.
                  </p>
                </div>
              ) : detailQuery.isPending ? (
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
                  <div className="border-rewear-border flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                    <div>
                      <h2 className="text-xl font-semibold">
                        Case #{shortId(detail.id)}
                      </h2>
                      <p className="text-rewear-muted font-mono text-xs">
                        Order #{shortId(detail.orderId)} · Buyer #
                        {shortId(detail.buyerId)} · Shop #
                        {shortId(detail.shopId)}
                      </p>
                    </div>
                    <span className="bg-rewear-soft rounded-lg px-3 py-1 text-xs font-semibold">
                      {detail.state}
                    </span>
                  </div>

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
            </div>
          </div>
        )}
      </div>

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
    </AdminWorkspaceLayout>
  );
}
