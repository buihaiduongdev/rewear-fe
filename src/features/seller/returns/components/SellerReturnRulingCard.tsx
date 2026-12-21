'use client';

import {
  canRequestDisputeAppeal,
  DISPUTE_OUTCOME_LABELS,
  formatIctDateTime,
} from '@/modules/disputes/api';
import type { disputeControllerCaseDetail } from '@/shared/api/generated/disputes/disputes';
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
        <span className="font-semibold">
          {isSellerAccepted
            ? (decision.finalOutcome ?? decision.outcome) === 'REQUIRE_RETURN'
              ? 'Seller accepted · Return & refund'
              : 'Seller accepted · Full refund'
            : `Admin ruling: ${DISPUTE_OUTCOME_LABELS[decision.finalOutcome ?? decision.outcome]}`}
        </span>
        {refundAmount != null && (
          <span className="font-bold tabular-nums">
            {formatPrice(refundAmount)}
          </span>
        )}
      </div>
      <p className="text-rewear-muted">
        {decision.finalReason ?? decision.reason}
      </p>

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border space-y-1 border-t pt-3"
        >
          <p className="font-semibold">
            Reconsideration requested ({appeal.party})
          </p>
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
            Request reconsideration (due{' '}
            {formatIctDateTime(decision.appealUntil)})
            <textarea
              rows={2}
              required
              maxLength={2000}
              value={appealReason}
              onChange={(e) => setAppealReason(e.target.value)}
              placeholder="State grounds for appealing this ruling…"
              className="border-rewear-border rounded-lg border bg-white p-2 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={isAppealing || !appealReason.trim()}
            className="border-rewear-text min-h-11 rounded-lg border px-4 text-xs font-semibold disabled:opacity-50"
          >
            {isAppealing ? 'Submitting…' : 'Submit appeal'}
          </button>
        </form>
      )}
    </div>
  );
}
