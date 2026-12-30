'use client';

import {
  DISPUTE_OUTCOME_LABELS,
  type DisputeAppealView,
  type DisputeDecisionView,
  type DisputeIssueView,
  formatIctDateTime,
  RETURN_STATE_LABELS,
  type ReturnView,
} from '@/modules/disputes/api';
import { CopyButton } from '@/shared/components/ui/copy-button';
import { formatPrice } from '@/shared/utils/product';
import { ChevronDown, Clock, Info } from 'lucide-react';

import type { DisputeRulingTarget } from '../hooks/use-dispute-decision-dialog';

const APPEAL_DUE_HINT =
  'Either party can submit 1 appeal within 2 business days of the initial ruling before it becomes final.';

const OUTCOME_TEXT_CLASS = {
  UPHOLD_CLAIM: 'font-semibold text-emerald-700',
  REQUIRE_RETURN: 'font-semibold text-amber-700',
  REJECT_CLAIM: 'font-semibold text-[#BA1A1A]',
} as const;

export function AdminDisputeDecisionCard({
  issue,
  decision,
  appeals,
  returnCase,
  isRefunding,
  onDownload,
  onConcludeAppeal,
  onIssueLabel,
  onExecuteRefund,
}: {
  issue: DisputeIssueView;
  decision: DisputeDecisionView;
  appeals: DisputeAppealView[];
  returnCase?: ReturnView;
  isRefunding: boolean;
  onDownload: (evidenceId: string) => void;
  onConcludeAppeal: (target: DisputeRulingTarget) => void;
  onIssueLabel: (returnCase: ReturnView) => void;
  onExecuteRefund: (decisionId: string) => void;
}) {
  const effectiveOutcome = decision.finalOutcome ?? decision.outcome;
  const refundAmount = decision.finalRefundAmount ?? decision.refundAmount ?? 0;
  const isSellerAccepted = decision.decidedAt === decision.appealUntil;
  const showAppealDue =
    issue.status === 'AWAITING_APPEAL' &&
    !isSellerAccepted &&
    !decision.finalizedAt;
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
    <div className="space-y-4">
      <h4 className="text-sm font-semibold">
        {isSellerAccepted ? 'Seller accepted' : 'Admin ruling'}
      </h4>

      <dl className="space-y-2 text-sm">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Outcome</dt>
          <dd className={OUTCOME_TEXT_CLASS[effectiveOutcome]}>
            {isSellerAccepted
              ? effectiveOutcome === 'REQUIRE_RETURN'
                ? 'Return & refund'
                : 'Full refund'
              : DISPUTE_OUTCOME_LABELS[effectiveOutcome]}
          </dd>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Refund</dt>
          <dd className="text-rewear-text font-semibold tabular-nums">
            {formatPrice(refundAmount)}
          </dd>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <dt className="text-rewear-muted w-24 shrink-0 text-xs">Note</dt>
          <dd className="text-rewear-text min-w-0 flex-1 leading-5">
            {decision.finalReason ?? decision.reason}
          </dd>
        </div>

        {showAppealDue && (
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <dt className="text-rewear-muted inline-flex w-24 shrink-0 items-center gap-1 text-xs">
              <Clock size={12} aria-hidden="true" className="shrink-0" />
              <span>Appeal due</span>
              <span className="group/tip relative inline-flex items-center">
                <button
                  type="button"
                  aria-label={APPEAL_DUE_HINT}
                  className="text-rewear-muted hover:text-rewear-text inline-flex cursor-help items-center"
                >
                  <Info size={12} aria-hidden="true" />
                </button>
                <span
                  role="tooltip"
                  className="bg-rewear-text pointer-events-none invisible absolute bottom-full left-0 z-50 mb-1.5 w-64 p-2.5 text-[11px] leading-4 font-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
                >
                  {APPEAL_DUE_HINT}
                </span>
              </span>
            </dt>
            <dd className="text-rewear-text text-xs tabular-nums">
              {formatIctDateTime(decision.appealUntil)}
            </dd>
          </div>
        )}

        {returnCase && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <dt className="text-rewear-muted w-24 shrink-0 text-xs">Return</dt>
            <dd className="text-rewear-text flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="font-medium">
                {RETURN_STATE_LABELS[returnCase.state]}
              </span>
              {returnCase.labelCode && (
                <>
                  <span className="text-rewear-muted" aria-hidden="true">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono font-semibold">
                    <span>{returnCase.labelCode}</span>
                    <CopyButton
                      value={returnCase.labelCode}
                      label="return waybill"
                    />
                  </span>
                  {returnCase.state !== 'READY' &&
                    returnCase.state !== 'EXPIRED' && (
                      <a
                        href={`/demo/shipper?code=${encodeURIComponent(returnCase.labelCode)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-rewear-muted hover:text-rewear-text font-semibold underline"
                      >
                        Simulate ↗
                      </a>
                    )}
                </>
              )}
              {returnCase.state === 'WAITING_LABEL' && (
                <button
                  type="button"
                  onClick={() => onIssueLabel(returnCase)}
                  className="bg-rewear-text ml-1 min-h-8 cursor-pointer rounded-none px-3 text-xs font-semibold text-white"
                >
                  Book return carrier
                </button>
              )}
            </dd>
          </div>
        )}
      </dl>

      <details className="group text-xs">
        <summary className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1 font-medium transition [&::-webkit-details-marker]:hidden">
          <span>Ruling details</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className="transition-transform group-open:rotate-180"
          />
        </summary>
        <dl className="text-rewear-muted border-rewear-border mt-2 space-y-1.5 border-l pl-3">
          <div className="flex flex-wrap gap-x-2">
            <dt className="w-32 shrink-0">Decided</dt>
            <dd className="text-rewear-text tabular-nums">
              {formatIctDateTime(decision.decidedAt)}
            </dd>
          </div>
          {decision.finalizedAt && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="w-32 shrink-0">Finalized</dt>
              <dd className="text-rewear-text tabular-nums">
                {formatIctDateTime(decision.finalizedAt)}
              </dd>
            </div>
          )}
          <div className="flex flex-wrap gap-x-2">
            <dt className="w-32 shrink-0">Item price</dt>
            <dd className="text-rewear-text tabular-nums">
              {formatPrice(decision.itemPrice)}
            </dd>
          </div>
        </dl>
      </details>

      {appeals.map((appeal) => (
        <div
          key={appeal.id}
          className="border-rewear-border bg-rewear-soft/40 space-y-2 border p-4"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              Appeal filed by {appeal.party}
            </span>
            {!decision.finalizedAt && (
              <span className="text-rewear-muted tabular-nums">
                Review due {formatIctDateTime(appeal.reviewDueAt)}
              </span>
            )}
          </div>
          <p className="text-sm">{appeal.reason}</p>
          {appeal.mediaIds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {appeal.mediaIds.map((mediaId, idx) => (
                <button
                  key={mediaId}
                  type="button"
                  onClick={() => onDownload(mediaId)}
                  className="cursor-pointer text-xs font-semibold underline"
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
          className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer rounded-none px-4 text-xs font-semibold"
        >
          Conclude appeal
        </button>
      )}

      {waitingForReturn && (
        <p className="text-rewear-muted text-xs">
          Refund waits until the returned item is received.
        </p>
      )}
      {canExecuteRefund && (
        <button
          type="button"
          disabled={isRefunding}
          onClick={() => onExecuteRefund(decision.id)}
          className="bg-rewear-text min-h-10 cursor-pointer rounded-none px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {isRefunding ? 'Executing refund…' : 'Execute refund'}
        </button>
      )}
    </div>
  );
}
