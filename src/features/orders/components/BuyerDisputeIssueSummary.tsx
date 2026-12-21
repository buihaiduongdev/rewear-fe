import {
  type DisputeIssueView,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';

interface BuyerDisputeIssueSummaryProps {
  issue: DisputeIssueView;
  caseId: string;
}

export function BuyerDisputeIssueSummary({
  issue,
  caseId,
}: BuyerDisputeIssueSummaryProps) {
  return (
    <>
      <DisputeIssueHeader
        issue={issue}
        caseLabel={`CASE #${shortId(issue.caseId ?? caseId)}`}
        titleClassName="text-lg font-semibold"
      />

      {/* Deadlines (relevant while case is actively under review) */}
      {issue.status === 'ACTIVE' && (
        <div className="border-rewear-border bg-rewear-soft grid gap-3 border p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-rewear-muted text-xs font-semibold">
              Seller response due
            </p>
            <p className="mt-0.5 text-xs">
              {formatIctDateTime(issue.sellerRespondBy)}
            </p>
          </div>
          <div>
            <p className="text-rewear-muted text-xs font-semibold">
              Admin review due
            </p>
            <p
              className={`mt-0.5 text-xs ${
                issue.reviewOverdue ? 'font-bold text-[#BA1A1A]' : ''
              }`}
            >
              {formatIctDateTime(issue.reviewDueAt)}
              {issue.reviewOverdue ? ' · Overdue' : ''}
            </p>
          </div>
          {issue.extendedAt && issue.extensionReason && (
            <div className="sm:col-span-2">
              <p className="text-rewear-muted text-xs font-semibold">
                Review extension note
              </p>
              <p className="mt-0.5 text-xs">{issue.extensionReason}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
