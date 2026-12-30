import {
  DISPUTE_OUTCOME_LABELS,
  type DisputeAppealView,
  type DisputeDecisionView,
  formatIctDateTime,
  getDisputeOutcomeVariant,
} from '@/modules/disputes/api';
import { DisputeAppealDue } from '@/modules/disputes/components/DisputeAppealDue';
import { Badge } from '@/shared/components/ui/badge';
import { formatPrice } from '@/shared/utils/product';
import { RotateCcw } from 'lucide-react';

export function BuyerDisputeRuling({
  decision,
  appeals,
  canAppeal,
  onAppeal,
}: {
  decision: DisputeDecisionView;
  appeals: DisputeAppealView[];
  canAppeal: boolean;
  onAppeal: () => void;
}) {
  const effectiveOutcome = decision.finalOutcome ?? decision.outcome;
  const isSellerAccepted = decision.decidedAt === decision.appealUntil;

  return (
    <div className="border-rewear-border space-y-4 border bg-[#F9F9FB] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-base font-semibold">
            {isSellerAccepted ? 'Seller accepted' : 'Admin ruling'}
          </h4>
          <Badge variant={getDisputeOutcomeVariant(effectiveOutcome)}>
            {isSellerAccepted
              ? effectiveOutcome === 'REQUIRE_RETURN'
                ? 'Return & refund'
                : 'Full refund'
              : DISPUTE_OUTCOME_LABELS[effectiveOutcome]}
          </Badge>
        </div>
        <span className="text-sm font-bold tabular-nums">
          {(decision.finalRefundAmount ?? decision.refundAmount) != null
            ? formatPrice(
                decision.finalRefundAmount ?? decision.refundAmount ?? 0,
              )
            : '0₫'}
        </span>
      </div>

      <div className="space-y-1 text-sm">
        <p className="text-rewear-muted text-xs font-semibold">
          {isSellerAccepted ? 'Seller note' : 'Ruling note'}
        </p>
        <p>{decision.finalReason ?? decision.reason}</p>
      </div>

      {appeals.length === 0 && !isSellerAccepted && !decision.finalizedAt && (
        <DisputeAppealDue appealUntil={decision.appealUntil} />
      )}

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border bg-rewear-surface space-y-1.5 border p-4 text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">Appeal filed by {appeal.party}</p>
            {!decision.finalizedAt && (
              <span className="text-rewear-muted text-xs tabular-nums">
                Review due {formatIctDateTime(appeal.reviewDueAt)}
              </span>
            )}
          </div>
          <p>{appeal.reason}</p>
        </div>
      ))}
      {canAppeal && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onAppeal}
            className="border-rewear-text hover:bg-rewear-text inline-flex min-h-10 cursor-pointer items-center gap-2 border px-4 text-xs font-semibold transition-colors hover:text-white"
          >
            <RotateCcw size={14} />
            Appeal ruling
          </button>
        </div>
      )}
    </div>
  );
}
