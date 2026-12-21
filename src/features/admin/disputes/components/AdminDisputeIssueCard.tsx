'use client';

import {
  type DisputeIssueView,
  formatIctDateTime,
  type ReturnView,
  shortId,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import type { disputeControllerAdminDetail } from '@/shared/api/generated/disputes/disputes';
import { ChevronDown } from 'lucide-react';

import type { DisputeRulingTarget } from '../hooks/use-dispute-decision-dialog';
import { AdminDisputeDecisionCard } from './AdminDisputeDecisionCard';

type AdminDisputeDetail = Awaited<
  ReturnType<typeof disputeControllerAdminDetail>
>['data'];

export function AdminDisputeIssueCard({
  detail,
  issue,
  shopName,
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
  shopName?: string | null;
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
    issue.mediaIds.includes(e.id),
  );
  const issueMessages = detail.messages.filter((m) => m.issueId === issue.id);
  const hasSellerReply = issueMessages.some((m) => m.party === 'SELLER');
  const decision = detail.decisions.find((d) => d.issueId === issue.id);
  const appeals = decision
    ? detail.appeals.filter((a) => a.decisionId === decision.id)
    : [];
  const returnCase = decision
    ? detail.returns.find((r) => r.decisionId === decision.id)
    : undefined;

  return (
    <article className="divide-rewear-border divide-y">
      {/* Issue summary (left) + Buyer evidence (right) */}
      <div className="flex flex-col gap-5 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <DisputeIssueHeader
            issue={issue}
            productHref={`/products/${issue.productId}`}
            shopName={shopName}
            shopHref={`/shops/${detail.shopId}`}
            inlineStatus
          />

          <div className="flex flex-wrap items-center gap-3">
            <details className="group text-xs">
              <summary className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1 font-medium transition [&::-webkit-details-marker]:hidden">
                <span>Case details</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className="transition-transform group-open:rotate-180"
                />
              </summary>
              <dl className="text-rewear-muted border-rewear-border mt-2 space-y-1.5 border-l pl-3">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Case ID</dt>
                  <dd className="text-rewear-text font-mono">
                    #{shortId(detail.id)}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Opened</dt>
                  <dd className="text-rewear-text tabular-nums">
                    {formatIctDateTime(detail.createdAt)}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Seller reply by</dt>
                  <dd className="text-rewear-text tabular-nums">
                    {formatIctDateTime(issue.sellerRespondBy)}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Review due</dt>
                  <dd
                    className={`tabular-nums ${
                      issue.reviewOverdue
                        ? 'font-semibold text-[#BA1A1A]'
                        : 'text-rewear-text'
                    }`}
                  >
                    {formatIctDateTime(issue.reviewDueAt)}
                    {issue.reviewOverdue ? ' (Overdue)' : ''}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Max review due</dt>
                  <dd className="text-rewear-text tabular-nums">
                    {formatIctDateTime(issue.maxReviewDueAt)}
                  </dd>
                </div>
                {issue.extensionReason && (
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="w-28 shrink-0">Extended</dt>
                    <dd className="text-rewear-text">
                      {issue.extensionReason}
                    </dd>
                  </div>
                )}
              </dl>
            </details>

            {issue.status === 'ACTIVE' && !issue.extendedAt && (
              <button
                type="button"
                onClick={() => onExtendSla(issue)}
                className="border-rewear-border hover:border-rewear-text h-7 cursor-pointer border bg-white px-2.5 text-xs font-medium transition"
              >
                Extend review due
              </button>
            )}
          </div>
        </div>

        {buyerEvidence.length > 0 && (
          <div className="shrink-0 sm:max-w-[240px]">
            <DisputeEvidenceList
              orderId={detail.orderId}
              evidence={buyerEvidence}
              title=""
              size="lg"
              isAdmin
              onDownload={onDownload}
            />
          </div>
        )}
      </div>

      {/* Conversation & Counter-evidence */}
      <div className="space-y-2.5 py-5">
        <h4 className="text-sm font-semibold">
          Conversation ({issueMessages.length})
        </h4>
        {!hasSellerReply && (
          <p className="text-rewear-muted text-xs">
            No seller reply recorded yet. Seller response due:{' '}
            {formatIctDateTime(issue.sellerRespondBy)}.
          </p>
        )}
        {issueMessages.length > 0 && (
          <DisputeMessageList
            orderId={detail.orderId}
            messages={issueMessages}
            evidence={detail.evidence}
            isAdmin
            sellerLabel={shopName}
            attachmentPrefix="Attachment"
            onDownload={onDownload}
          />
        )}
      </div>

      {issue.status === 'ACTIVE' && (
        <div className="flex flex-wrap gap-3 py-5">
          <button
            type="button"
            onClick={() => onOpenRuling({ issue, mode: 'INITIAL' })}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 cursor-pointer px-5 text-sm font-semibold transition"
          >
            Record ruling
          </button>
        </div>
      )}

      {decision && (
        <div className="pt-5">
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
        </div>
      )}
    </article>
  );
}
