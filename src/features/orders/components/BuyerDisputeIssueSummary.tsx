import {
  DISPUTE_ISSUE_STATUS_LABELS,
  DISPUTE_KIND_LABELS,
  type DisputeIssueView,
  formatIctDateTime,
  shortId,
} from '@/modules/disputes/api';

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
      {/* Issue Summary & SLA Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-rewear-muted font-mono text-xs">
            CASE #{shortId(issue.caseId ?? caseId)}
          </p>
          <h3 className="text-lg font-semibold">
            {DISPUTE_KIND_LABELS[issue.kind] ?? issue.kind}
          </h3>
          {issue.productTitle && (
            <p className="text-sm font-medium">{issue.productTitle}</p>
          )}
          <p className="text-sm leading-6">{issue.description}</p>
        </div>
        <span
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            issue.reviewOverdue
              ? 'bg-[#BA1A1A]/10 text-[#BA1A1A]'
              : 'bg-rewear-soft text-rewear-text'
          }`}
        >
          {DISPUTE_ISSUE_STATUS_LABELS[issue.status] ?? issue.status}
        </span>
      </div>

      {/* SLA Deadlines */}
      <div className="bg-rewear-soft grid gap-3 rounded-lg p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-rewear-muted text-xs font-semibold">
            Seller response due
          </p>
          <p className="mt-0.5 font-mono text-xs">
            {formatIctDateTime(issue.sellerRespondBy)}
          </p>
        </div>
        <div>
          <p className="text-rewear-muted text-xs font-semibold">
            Admin review SLA
          </p>
          <p
            className={`mt-0.5 font-mono text-xs ${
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
              SLA extension note
            </p>
            <p className="mt-0.5 text-xs">{issue.extensionReason}</p>
          </div>
        )}
      </div>
    </>
  );
}
