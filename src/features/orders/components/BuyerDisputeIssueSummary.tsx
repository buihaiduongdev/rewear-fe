import type { ReactNode } from 'react';

import type { DisputeIssueView } from '@/modules/disputes/api';
import { DisputeCaseDetails } from '@/modules/disputes/components/DisputeCaseDetails';
import { DisputeIssueHeader } from '@/modules/disputes/components/DisputeIssueHeader';

interface BuyerDisputeIssueSummaryProps {
  issue: DisputeIssueView;
  caseId: string;
  paymentMethod?: string;
  action?: ReactNode;
}

export function BuyerDisputeIssueSummary({
  issue,
  caseId,
  paymentMethod,
  action,
}: BuyerDisputeIssueSummaryProps) {
  return (
    <div className="space-y-3">
      <DisputeIssueHeader
        issue={issue}
        paymentMethod={paymentMethod}
        titleClassName="text-lg font-semibold"
        action={action}
        inlineStatus
      />

      <DisputeCaseDetails
        caseId={issue.caseId ?? caseId}
        openedAt={issue.createdAt}
        issue={issue}
      />
    </div>
  );
}
