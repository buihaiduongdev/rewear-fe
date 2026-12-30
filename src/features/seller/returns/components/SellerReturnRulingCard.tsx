'use client';

import {
  canRequestDisputeAppeal,
  DISPUTE_OUTCOME_LABELS,
  getDisputeOutcomeVariant,
} from '@/modules/disputes/api';
import { DisputeAppealDue } from '@/modules/disputes/components/DisputeAppealDue';
import type { disputeControllerCaseDetail } from '@/shared/api/generated/disputes/disputes';
import { Badge } from '@/shared/components/ui/badge';
import { formatPrice } from '@/shared/utils/product';

type DisputeDetailData = Awaited<
  ReturnType<typeof disputeControllerCaseDetail>
>['data'];
type DisputeDecision = DisputeDetailData['decisions'][number];
type DisputeAppeal = DisputeDetailData['appeals'][number];
type DisputeIssueStatus = DisputeDetailData['issues'][number]['status'];

export function SellerReturnRulingCard({
  issueStatus,
  decision,
  appeals,
  renderedAt,
  appealReason,
  setAppealReason,
  isAppealing,
  onSubmitAppeal,
}: {
  issueStatus: DisputeIssueStatus;
  decision: DisputeDecision;
  appeals: DisputeAppeal[];
  renderedAt: number;
  appealReason: string;
  setAppealReason: (value: string) => void;
  isAppealing: boolean;
  onSubmitAppeal: (decisionId: string) => void;
}) {
  const effectiveOutcome = decision.finalOutcome ?? decision.outcome;
  const refundAmount = decision.finalRefundAmount ?? decision.refundAmount;
  const isSellerAccepted = decision.decidedAt === decision.appealUntil;
  const canAppeal = canRequestDisputeAppeal(
    issueStatus,
    decision,
    appeals,
    'SELLER',
    renderedAt,
  );

  return (
    <div className="border-rewear-border space-y-3 border bg-[#F9F9FB] p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">
            {isSellerAccepted ? 'Seller accepted' : 'Admin ruling'}
          </span>
          <Badge variant={getDisputeOutcomeVariant(effectiveOutcome)}>
            {isSellerAccepted
              ? effectiveOutcome === 'REQUIRE_RETURN'
                ? 'Return & refund'
                : 'Full refund'
              : DISPUTE_OUTCOME_LABELS[effectiveOutcome]}
          </Badge>
        </div>
        {refundAmount != null && (
          <span className="font-bold tabular-nums">
            {formatPrice(refundAmount)}
          </span>
        )}
      </div>
      <p className="text-rewear-muted">
        {decision.finalReason ?? decision.reason}
      </p>

      {issueStatus === 'AWAITING_APPEAL' &&
        !isSellerAccepted &&
        !decision.finalizedAt && (
          <DisputeAppealDue appealUntil={decision.appealUntil} />
        )}

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border space-y-1 border-t pt-3"
        >
          <p className="font-semibold">Appeal filed by {appeal.party}</p>
          <p>{appeal.reason}</p>
        </div>
      ))}
      {canAppeal && (
        <form
          className="border-rewear-border space-y-2 border-t pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitAppeal(decision.id);
          }}
        >
          <label className="grid gap-1 text-xs font-semibold">
            Appeal reason
            <textarea
              rows={2}
              required
              maxLength={2000}
              value={appealReason}
              onChange={(e) => setAppealReason(e.target.value)}
              placeholder="Explain why the ruling should be appealed…"
              className="border-rewear-border focus:border-rewear-text rounded-none border bg-white p-2 font-normal outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={isAppealing || !appealReason.trim()}
            className="border-rewear-text min-h-10 cursor-pointer rounded-none border px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAppealing ? 'Submitting…' : 'Submit appeal'}
          </button>
        </form>
      )}
    </div>
  );
}
