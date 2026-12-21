'use client';

import {
  DISPUTE_OUTCOME_LABELS,
  DISPUTE_RESPONSIBILITY_LABELS,
  type DisputeAppealView,
  type DisputeDecisionView,
  type DisputeIssueView,
  formatIctDateTime,
  RETURN_STATE_LABELS,
  type ReturnView,
} from '@/modules/disputes/api';
import { CopyButton } from '@/shared/components/ui/copy-button';
import { formatPrice } from '@/shared/utils/product';

import type { DisputeRulingTarget } from '../hooks/use-dispute-decision-dialog';

export function AdminDisputeDecisionCard({
  issue,
  decision,
  appeals,
  returnCase,
  isRefunding,
  isUpdatingCarrier,
  onDownload,
  onConcludeAppeal,
  onIssueLabel,
  onUpdateCarrierStatus,
  onExecuteRefund,
}: {
  issue: DisputeIssueView;
  decision: DisputeDecisionView;
  appeals: DisputeAppealView[];
  returnCase?: ReturnView;
  isRefunding: boolean;
  isUpdatingCarrier: boolean;
  onDownload: (evidenceId: string) => void;
  onConcludeAppeal: (target: DisputeRulingTarget) => void;
  onIssueLabel: (returnCase: ReturnView) => void;
  onUpdateCarrierStatus: (input: {
    returnId: string;
    status: 'IN_TRANSIT' | 'DELIVERED';
  }) => void;
  onExecuteRefund: (decisionId: string) => void;
}) {
  const refundAmount = decision.finalRefundAmount ?? decision.refundAmount ?? 0;
  const isSellerAccepted = decision.decidedAt === decision.appealUntil;
  const waitingForReturn =
    issue.status === 'AWAITING_EXECUTION' &&
    decision.finalOutcome === 'REQUIRE_RETURN' &&
    returnCase?.state !== 'READY';
  const canExecuteRefund =
    issue.status === 'AWAITING_EXECUTION' &&
    Boolean(decision.finalizedAt) &&
    (decision.finalRefundAmount ?? 0) > 0 &&
    (decision.finalOutcome === 'UPHOLD_CLAIM' ||
      (decision.finalOutcome === 'REQUIRE_RETURN' &&
        returnCase?.state === 'READY'));

  return (
    <div className="border-rewear-border space-y-3 rounded-none border bg-[#F9F9FB] p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">
          {isSellerAccepted
            ? (decision.finalOutcome ?? decision.outcome) === 'REQUIRE_RETURN'
              ? 'Seller accepted · Return & refund'
              : 'Seller accepted · Full refund'
            : `Ruling: ${DISPUTE_OUTCOME_LABELS[decision.finalOutcome ?? decision.outcome]}`}
        </span>
        <span className="text-xs font-bold tabular-nums">
          Refund: {formatPrice(refundAmount)} / Item{' '}
          {formatPrice(decision.itemPrice)}
        </span>
      </div>
      <p className="text-rewear-muted text-xs">
        Responsibility: {DISPUTE_RESPONSIBILITY_LABELS[decision.responsibility]}{' '}
        · Decided {formatIctDateTime(decision.decidedAt)}
      </p>
      <p>{decision.finalReason ?? decision.reason}</p>

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border space-y-2 rounded-none border bg-white p-4"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              Appeal filed by {appeal.party}
            </span>
            <span className="text-rewear-muted">
              Due {formatIctDateTime(appeal.reviewDueAt)}
            </span>
          </div>
          <p className="text-sm">{appeal.reason}</p>
          {appeal.mediaIds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {appeal.mediaIds.map((mediaId, idx) => (
                <button
                  key={mediaId}
                  type="button"
                  onClick={() => onDownload(mediaId)}
                  className="text-xs font-semibold underline"
                >
                  Appeal attachment {idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}

      {appeals.length > 0 && issue.status === 'APPEAL_REVIEW' && (
        <button
          type="button"
          onClick={() =>
            onConcludeAppeal({
              issue,
              mode: 'APPEAL',
              decision,
            })
          }
          className="bg-rewear-accent text-rewear-text min-h-11 rounded-none px-4 text-xs font-semibold"
        >
          Conclude appeal
        </button>
      )}

      {returnCase && (
        <div className="border-rewear-border space-y-3 rounded-none border bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold">
              Return shipment · {RETURN_STATE_LABELS[returnCase.state]}
            </span>
            <span className="inline-flex items-center gap-1 font-bold">
              <span>{returnCase.labelCode ?? 'No waybill yet'}</span>
              {returnCase.labelCode && (
                <CopyButton
                  value={returnCase.labelCode}
                  label="return waybill"
                />
              )}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {returnCase.state === 'WAITING_LABEL' && (
              <button
                type="button"
                onClick={() => onIssueLabel(returnCase)}
                className="bg-rewear-text min-h-11 rounded-none px-4 text-xs font-semibold text-white"
              >
                Issue return label
              </button>
            )}
            {returnCase.state === 'AWAITING_HANDOVER' && (
              <button
                type="button"
                disabled={isUpdatingCarrier}
                onClick={() =>
                  onUpdateCarrierStatus({
                    returnId: returnCase.id,
                    status: 'IN_TRANSIT',
                  })
                }
                className="border-rewear-border min-h-11 rounded-none border px-3 text-xs font-semibold"
              >
                Mark In Transit
              </button>
            )}
            {returnCase.state === 'IN_TRANSIT' && (
              <button
                type="button"
                disabled={isUpdatingCarrier}
                onClick={() =>
                  onUpdateCarrierStatus({
                    returnId: returnCase.id,
                    status: 'DELIVERED',
                  })
                }
                className="border-rewear-border min-h-11 rounded-none border px-3 text-xs font-semibold"
              >
                Mark Delivered
              </button>
            )}
          </div>
        </div>
      )}

      {waitingForReturn && (
        <p className="text-rewear-muted text-sm">
          Refund waits until the returned item is received.
        </p>
      )}
      {canExecuteRefund && (
        <button
          type="button"
          disabled={isRefunding}
          onClick={() => onExecuteRefund(decision.id)}
          className="bg-rewear-text min-h-11 rounded-none px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isRefunding ? 'Executing refund…' : 'Execute refund'}
        </button>
      )}
    </div>
  );
}
