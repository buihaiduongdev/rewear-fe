import type { ReactNode } from 'react';

import {
  type DisputeIssueView,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';
import { ChevronDown } from 'lucide-react';

interface BuyerDisputeIssueSummaryProps {
  issue: DisputeIssueView;
  caseId: string;
  action?: ReactNode;
}

export function BuyerDisputeIssueSummary({
  issue,
  caseId,
  action,
}: BuyerDisputeIssueSummaryProps) {
  return (
    <div className="space-y-3">
      <DisputeIssueHeader
        issue={issue}
        titleClassName="text-lg font-semibold"
        action={action}
        inlineStatus
      />

      <details className="group text-xs">
        <summary className="text-rewear-muted hover:text-rewear-text inline-flex cursor-pointer list-none items-center gap-1 font-medium transition [&::-webkit-details-marker]:hidden">
          <span>Case details</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className="transition-transform group-open:rotate-180"
          />
        </summary>
        <dl className="text-rewear-muted mt-2 space-y-1.5 border-l border-rewear-border pl-3">
          <div className="flex flex-wrap gap-x-2">
            <dt className="w-28 shrink-0">Case ID</dt>
            <dd className="text-rewear-text font-mono">
              #{shortId(issue.caseId ?? caseId)}
            </dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="w-28 shrink-0">Opened</dt>
            <dd className="text-rewear-text tabular-nums">
              {formatIctDateTime(issue.createdAt)}
            </dd>
          </div>
          {issue.status === 'ACTIVE' && (
            <>
              <div className="flex flex-wrap gap-x-2">
                <dt className="w-28 shrink-0">Seller reply by</dt>
                <dd className="text-rewear-text tabular-nums">
                  {formatIctDateTime(issue.sellerRespondBy)}
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="w-28 shrink-0">Admin review due</dt>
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
              {issue.extendedAt && issue.extensionReason && (
                <div className="flex flex-wrap gap-x-2">
                  <dt className="w-28 shrink-0">Extension</dt>
                  <dd className="text-rewear-text">{issue.extensionReason}</dd>
                </div>
              )}
            </>
          )}
        </dl>
      </details>
    </div>
  );
}
