import {
  type DisputeIssueView,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';
import { ChevronDown, Info, ShieldCheck, Store } from 'lucide-react';

const SELLER_DUE_HINT =
  'Seller has 1 business day to reply or accept the claim. Admin can rule once the seller replies or after this deadline.';
const ADMIN_DUE_HINT =
  'Admin has 3 business days from case opening to issue the first ruling. Past-due cases are flagged as Overdue.';

export function DisputeCaseDetails({
  caseId,
  openedAt,
  issue,
  alwaysShowDeadlines = false,
}: {
  caseId: string;
  openedAt: string;
  issue: Pick<
    DisputeIssueView,
    'status' | 'sellerRespondBy' | 'reviewDueAt' | 'reviewOverdue'
  >;
  alwaysShowDeadlines?: boolean;
}) {
  const showDeadlines = alwaysShowDeadlines || issue.status === 'ACTIVE';

  return (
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
          <dt className="w-40 shrink-0">Case ID</dt>
          <dd className="text-rewear-text font-mono">#{shortId(caseId)}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="w-40 shrink-0">Opened</dt>
          <dd className="text-rewear-text tabular-nums">
            {formatIctDateTime(openedAt)}
          </dd>
        </div>
        {showDeadlines && (
          <>
            <div className="flex flex-wrap gap-x-2">
              <dt className="inline-flex w-40 shrink-0 items-center gap-1.5">
                <Store size={12} aria-hidden="true" className="shrink-0" />
                <span>Seller reply due</span>
                <span className="group/tip relative inline-flex items-center">
                  <button
                    type="button"
                    aria-label={SELLER_DUE_HINT}
                    className="text-rewear-muted hover:text-rewear-text inline-flex cursor-help items-center"
                  >
                    <Info size={12} aria-hidden="true" />
                  </button>
                  <span
                    role="tooltip"
                    className="bg-rewear-text pointer-events-none invisible absolute bottom-full left-0 z-50 mb-1.5 w-64 p-2.5 text-[11px] leading-4 font-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
                  >
                    {SELLER_DUE_HINT}
                  </span>
                </span>
              </dt>
              <dd className="text-rewear-text tabular-nums">
                {formatIctDateTime(issue.sellerRespondBy)}
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="inline-flex w-40 shrink-0 items-center gap-1.5">
                <ShieldCheck
                  size={12}
                  aria-hidden="true"
                  className="shrink-0"
                />
                <span>Admin review due</span>
                <span className="group/tip relative inline-flex items-center">
                  <button
                    type="button"
                    aria-label={ADMIN_DUE_HINT}
                    className="text-rewear-muted hover:text-rewear-text inline-flex cursor-help items-center"
                  >
                    <Info size={12} aria-hidden="true" />
                  </button>
                  <span
                    role="tooltip"
                    className="bg-rewear-text pointer-events-none invisible absolute bottom-full left-0 z-50 mb-1.5 w-64 p-2.5 text-[11px] leading-4 font-normal text-white opacity-0 shadow-lg transition-opacity group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
                  >
                    {ADMIN_DUE_HINT}
                  </span>
                </span>
              </dt>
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
          </>
        )}
      </dl>
    </details>
  );
}
