'use client';

import {
  type DisputeIssueView,
  formatIctDateTime,
  type ReturnView,
} from '@/modules/disputes/api';
import { DisputeEvidenceList } from '@/modules/disputes/components/DisputeEvidenceList';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { DisputeMessageList } from '@/modules/disputes/components/DisputeMessageList';
import type { disputeControllerAdminDetail } from '@/shared/api/generated/disputes/disputes';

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
    <article className="space-y-5">
      <DisputeIssueHeader
        issue={issue}
        productHref={`/products/${issue.productId}`}
        shopName={shopName}
        shopHref={`/shops/${detail.shopId}`}
      />

      {/* Deadlines + Extend */}
      <div className="border-rewear-border bg-rewear-soft flex flex-wrap items-center justify-between gap-3 border p-4 text-xs">
        <div className="space-y-1">
          <p>
            Review due: {formatIctDateTime(issue.reviewDueAt)}
            {issue.reviewOverdue ? ' (OVERDUE)' : ''}
          </p>
          <p className="text-rewear-muted">
            Max review due: {formatIctDateTime(issue.maxReviewDueAt)}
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
            className="border-rewear-text min-h-11 cursor-pointer border bg-white px-3.5 text-xs font-semibold"
          >
            Extend review due
          </button>
        )}
      </div>

      {/* Buyer Submitted Evidence */}
      {buyerEvidence.length === 0 ? (
        <div className="space-y-1">
          <h4 className="text-sm font-semibold">Buyer evidence (0)</h4>
          <p className="text-rewear-muted text-xs">No files attached.</p>
        </div>
      ) : (
        <DisputeEvidenceList
          orderId={detail.orderId}
          evidence={buyerEvidence}
          title={`Buyer evidence (${buyerEvidence.length})`}
          isAdmin
          onDownload={onDownload}
        />
      )}

      {/* Conversation & Counter-evidence */}
      <div className="space-y-2.5">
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
        <div className="flex flex-wrap gap-3">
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
