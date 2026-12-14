'use client';

import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeIssueView,
  formatIctDateTime,
  type ReturnView,
} from '@/modules/disputes/api';
import type { disputeControllerAdminDetail } from '@/shared/api/generated/disputes/disputes';
import { FileText } from 'lucide-react';

import type { DisputeRulingTarget } from '../hooks/use-dispute-decision-dialog';
import { AdminDisputeDecisionCard } from './AdminDisputeDecisionCard';

type AdminDisputeDetail = Awaited<
  ReturnType<typeof disputeControllerAdminDetail>
>['data'];

export function AdminDisputeIssueCard({
  detail,
  issue,
  isRefunding,
  isUpdatingCarrier,
  onDownload,
  onExtendSla,
  onOpenRuling,
  onIssueLabel,
  onUpdateCarrierStatus,
  onExecuteRefund,
}: {
  detail: AdminDisputeDetail;
  issue: DisputeIssueView;
  isRefunding: boolean;
  isUpdatingCarrier: boolean;
  onDownload: (evidenceId: string) => void;
  onExtendSla: (issue: DisputeIssueView) => void;
  onOpenRuling: (target: DisputeRulingTarget) => void;
  onIssueLabel: (returnCase: ReturnView) => void;
  onUpdateCarrierStatus: (input: {
    returnId: string;
    status: 'IN_TRANSIT' | 'DELIVERED';
  }) => void;
  onExecuteRefund: (decisionId: string) => void;
}) {
  const buyerEvidence = detail.evidence.filter((e) =>
    issue.evidenceIds.includes(e.id),
  );
  const buyerMessages = detail.messages.filter(
    (m) => m.issueId === issue.id && m.party === 'BUYER',
  );
  const sellerMessages = detail.messages.filter(
    (m) => m.issueId === issue.id && m.party === 'SELLER',
  );
  const decision = detail.decisions.find((d) => d.issueId === issue.id);
  const appeals = decision
    ? detail.appeals.filter((a) => a.decisionId === decision.id)
    : [];
  const returnCase = decision
    ? detail.returns.find((r) => r.decisionId === decision.id)
    : undefined;

  return (
    <article className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">
            {DISPUTE_KIND_LABELS[issue.kind]}
          </h3>
          {issue.productTitle && (
            <p className="text-sm font-medium">{issue.productTitle}</p>
          )}
          <p className="mt-1 text-sm leading-6">{issue.description}</p>
        </div>
        <span
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
            issue.reviewOverdue
              ? 'bg-[#BA1A1A] text-white'
              : 'bg-rewear-soft text-rewear-text'
          }`}
        >
          {DISPUTE_ISSUE_STATUS_LABELS[issue.status]}
        </span>
      </div>

      {/* SLA Info + Extend SLA */}
      <div className="bg-rewear-soft flex flex-wrap items-center justify-between gap-3 rounded-lg p-4 text-xs">
        <div className="space-y-1">
          <p className="font-mono">
            Review due: {formatIctDateTime(issue.reviewDueAt)}
            {issue.reviewOverdue ? ' (OVERDUE)' : ''}
          </p>
          <p className="text-rewear-muted font-mono">
            Max SLA: {formatIctDateTime(issue.maxReviewDueAt)}
          </p>
          {issue.extensionReason && (
            <p className="text-rewear-text">
              Extended: {issue.extensionReason}
            </p>
          )}
        </div>
        {issue.status === 'ACTIVE' && !issue.extendedAt && (
          <button
            type="button"
            onClick={() => onExtendSla(issue)}
            className="border-rewear-text min-h-11 rounded-lg border bg-white px-3.5 text-xs font-semibold"
          >
            Extend SLA
          </button>
        )}
      </div>

      {/* Two-Sided Evidence Viewer */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border-rewear-border space-y-3 rounded-lg border p-4">
          <h4 className="text-sm font-semibold">Buyer claim &amp; evidence</h4>
          <p className="text-sm">{issue.description}</p>
          <div className="flex flex-wrap gap-2">
            {buyerEvidence.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onDownload(ev.id)}
                className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold"
              >
                <FileText size={13} />
                {ev.tags.join(', ') || 'File'}
              </button>
            ))}
          </div>
          {buyerMessages.map((msg) => (
            <div
              key={msg.id}
              className="bg-rewear-soft space-y-1 rounded-lg p-3 text-xs"
            >
              <p className="text-rewear-muted font-mono">
                {formatIctDateTime(msg.createdAt)}
              </p>
              <p className="text-sm">{msg.text}</p>
              {msg.evidenceIds.map((id, i) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onDownload(id)}
                  className="mr-2 font-semibold underline"
                >
                  File {i + 1}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="border-rewear-border space-y-3 rounded-lg border p-4">
          <h4 className="text-sm font-semibold">
            Seller response &amp; counter-evidence
          </h4>
          {sellerMessages.length === 0 ? (
            <p className="text-rewear-muted text-xs">
              No seller reply recorded yet. Response SLA:{' '}
              {formatIctDateTime(issue.sellerRespondBy)}.
            </p>
          ) : (
            sellerMessages.map((msg) => (
              <div
                key={msg.id}
                className="bg-rewear-soft space-y-1 rounded-lg p-3 text-xs"
              >
                <p className="text-rewear-muted font-mono">
                  {formatIctDateTime(msg.createdAt)}
                </p>
                <p className="text-sm">{msg.text}</p>
                {msg.evidenceIds.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onDownload(id)}
                    className="mr-2 font-semibold underline"
                  >
                    Counter-evidence {i + 1}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {issue.status === 'ACTIVE' && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onOpenRuling({ issue, mode: 'INITIAL' })}
            className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold"
          >
            Record ruling
          </button>
        </div>
      )}

      {decision && (
        <AdminDisputeDecisionCard
          issue={issue}
          decision={decision}
          appeals={appeals}
          returnCase={returnCase}
          isRefunding={isRefunding}
          isUpdatingCarrier={isUpdatingCarrier}
          onDownload={onDownload}
          onConcludeAppeal={onOpenRuling}
          onIssueLabel={onIssueLabel}
          onUpdateCarrierStatus={onUpdateCarrierStatus}
          onExecuteRefund={onExecuteRefund}
        />
      )}
    </article>
  );
}
