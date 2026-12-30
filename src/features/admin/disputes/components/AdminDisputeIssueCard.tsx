'use client';

import {
  type DisputeIssueView,
  formatIctDateTime,
  type ReturnView,
} from '@/modules/disputes/api';
import { DisputeCaseDetails } from '@/modules/disputes/components/DisputeCaseDetails';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import type { disputeControllerAdminDetail } from '@/shared/api/generated/disputes/disputes';
import { ChevronDown } from 'lucide-react';

import type { DisputeRulingTarget } from '../hooks/use-dispute-decision-dialog';
import { AdminDisputeDecisionCard } from './AdminDisputeDecisionCard';

type AdminDisputeDetail = Awaited<
  ReturnType<typeof disputeControllerAdminDetail>
>['data'] & { paymentMethod?: string };

export function AdminDisputeIssueCard({
  detail,
  issue,
  renderedAt,
  shopName,
  isRefunding,
  onDownload,
  onOpenRuling,
  onIssueLabel,
  onExecuteRefund,
}: {
  detail: AdminDisputeDetail;
  issue: DisputeIssueView;
  renderedAt: number;
  shopName?: string | null;
  isRefunding: boolean;
  onDownload: (evidenceId: string) => void;
  onOpenRuling: (target: DisputeRulingTarget) => void;
  onIssueLabel: (returnCase: ReturnView) => void;
  onExecuteRefund: (decisionId: string) => void;
}) {
  const buyerEvidence = detail.evidence.filter((e) =>
    issue.mediaIds.includes(e.id),
  );
  const issueMessages = detail.messages.filter((m) => m.issueId === issue.id);
  const hasSellerReply = issueMessages.some((m) => m.party === 'SELLER');
  const waitingForSellerReply =
    !hasSellerReply && renderedAt <= Date.parse(issue.sellerRespondBy);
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
            paymentMethod={detail.paymentMethod}
            productHref={`/products/${issue.productId}`}
            shopName={shopName}
            shopHref={`/shops/${detail.shopId}`}
            inlineStatus
          />

          <DisputeCaseDetails
            caseId={detail.id}
            openedAt={detail.createdAt}
            issue={issue}
            alwaysShowDeadlines
          />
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
      <details className="group py-5">
        <summary className="hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold transition [&::-webkit-details-marker]:hidden">
          <span>Replies ({issueMessages.length})</span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className="text-rewear-muted transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="mt-3 space-y-2.5">
          {!hasSellerReply && (
            <p className="text-rewear-muted text-xs">
              No seller reply recorded yet. Seller reply due:{' '}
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
      </details>

      {issue.status === 'ACTIVE' && (
        <div className="flex flex-wrap items-center gap-3 py-5">
          {waitingForSellerReply ? (
            <p className="border-rewear-border bg-rewear-soft/60 text-rewear-muted border px-3.5 py-2.5 text-xs">
              Waiting for seller reply until{' '}
              <span className="text-rewear-text font-medium tabular-nums">
                {formatIctDateTime(issue.sellerRespondBy)}
              </span>
              . Ruling unlocks once the seller replies or the deadline passes.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => onOpenRuling({ issue, mode: 'INITIAL' })}
              className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 min-h-11 cursor-pointer px-5 text-sm font-semibold transition"
            >
              Record ruling
            </button>
          )}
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
            onDownload={onDownload}
            onConcludeAppeal={onOpenRuling}
            onIssueLabel={onIssueLabel}
            onExecuteRefund={onExecuteRefund}
          />
        </div>
      )}
    </article>
  );
}
