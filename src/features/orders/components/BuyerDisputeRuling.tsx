import {
  DISPUTE_OUTCOME_LABELS,
  DISPUTE_RESPONSIBILITY_LABELS,
  type DisputeAppealView,
  type DisputeDecisionView,
  formatIctDateTime,
} from '@/modules/disputes/api';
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
  const isSellerAccepted = decision.decidedAt === decision.appealUntil;

  return (
    <div className="border-rewear-border space-y-4 border bg-[#F9F9FB] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-base font-semibold">
          {isSellerAccepted ? 'Seller accepted' : 'Admin ruling'}
        </h4>
        <span className="bg-rewear-text text-rewear-surface px-2.5 py-1 text-xs font-semibold">
          {isSellerAccepted
            ? (decision.finalOutcome ?? decision.outcome) === 'REQUIRE_RETURN'
              ? 'Return & refund'
              : 'Full refund'
            : DISPUTE_OUTCOME_LABELS[decision.finalOutcome ?? decision.outcome]}
        </span>
      </div>

      <dl
        className={`grid gap-3 text-sm ${
          isSellerAccepted ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
        }`}
      >
        <div>
          <dt className="text-rewear-muted text-xs">Responsibility</dt>
          <dd className="mt-0.5 font-semibold">
            {DISPUTE_RESPONSIBILITY_LABELS[decision.responsibility]}
          </dd>
        </div>
        <div>
          <dt className="text-rewear-muted text-xs">Approved refund</dt>
          <dd className="mt-0.5 text-sm font-bold tabular-nums">
            {(decision.finalRefundAmount ?? decision.refundAmount) != null
              ? formatPrice(
                  decision.finalRefundAmount ?? decision.refundAmount ?? 0,
                )
              : '0₫'}
          </dd>
        </div>
        {!isSellerAccepted && (
          <div>
            <dt className="text-rewear-muted text-xs">
              Reconsideration deadline
            </dt>
            <dd className="mt-0.5 text-xs">
              {formatIctDateTime(decision.appealUntil)}
            </dd>
          </div>
        )}
      </dl>

      <div className="space-y-1 text-sm">
        <p className="text-rewear-muted text-xs font-semibold">
          {isSellerAccepted ? 'Seller note' : 'Decision rationale'}
        </p>
        <p>{decision.finalReason ?? decision.reason}</p>
      </div>

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border bg-rewear-surface space-y-1.5 border p-4 text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">
              Reconsideration requested ({appeal.party})
            </p>
            <span className="text-rewear-muted text-xs">
              Filed {formatIctDateTime(appeal.filedAt)}
            </span>
          </div>
          <p>{appeal.reason}</p>
          <p className="text-rewear-muted text-xs">
            Review due: {formatIctDateTime(appeal.reviewDueAt)}
          </p>
        </div>
      ))}
      {canAppeal && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-rewear-muted text-xs">
            You may submit a one-time reconsideration request within 2 business
            days of the ruling.
          </p>
          <button
            type="button"
            onClick={onAppeal}
            className="border-rewear-text hover:bg-rewear-text inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-semibold transition-colors hover:text-white"
          >
            <RotateCcw size={15} />
            Request reconsideration
          </button>
        </div>
      )}
    </div>
  );
}
