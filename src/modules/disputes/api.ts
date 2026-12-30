import {
  disputeControllerAdminDownload,
  disputeControllerDownload,
} from '@/shared/api/generated/disputes/disputes';
import { formatVietnamDateTime } from '@/shared/utils/date';

type DisputeCaseState = 'OPEN' | 'CLOSED';
export type DisputeIssueState =
  | 'ACTIVE'
  | 'AWAITING_APPEAL'
  | 'APPEAL_REVIEW'
  | 'AWAITING_EXECUTION'
  | 'RESOLVED_NO_REFUND'
  | 'RESOLVED_REFUND';
export type DisputeKind =
  'WRONG_ITEM' | 'NOT_AS_DESCRIBED' | 'MISSING_ITEM' | 'TRANSIT_DAMAGE';
export type DisputeParty = 'BUYER' | 'SELLER';
export type DisputeDecisionOutcome =
  'UPHOLD_CLAIM' | 'REJECT_CLAIM' | 'REQUIRE_RETURN';
export type DisputeResponsibility =
  'SELLER' | 'BUYER' | 'CARRIER' | 'UNDETERMINED';
export type ReturnState =
  'WAITING_LABEL' | 'AWAITING_HANDOVER' | 'IN_TRANSIT' | 'READY' | 'EXPIRED';

export interface DisputeEvidenceView {
  id: string;
  orderId?: string;
  mimeType: string;
  sizeBytes: number;
  createdAt?: string;
}

export interface DisputeIssueView {
  id: string;
  caseId: string;
  productId: string;
  productTitle?: string;
  productCoverUrl?: string | null;
  itemPrice?: number;
  kind: DisputeKind;
  description: string;
  mediaIds: string[];
  status: DisputeIssueState;
  sellerRespondBy: string;
  reviewDueAt: string;
  maxReviewDueAt: string;
  extendedAt: string | null;
  extensionReason: string | null;
  reviewOverdue: boolean;
  sellerReplied?: boolean;
  createdAt: string;
}

export function isWaitingForSellerReply(
  issue: Pick<DisputeIssueView, 'status' | 'sellerReplied' | 'sellerRespondBy'>,
  nowMs: number,
): boolean {
  return (
    issue.status === 'ACTIVE' &&
    issue.sellerReplied === false &&
    nowMs <= Date.parse(issue.sellerRespondBy)
  );
}

export const DISPUTE_QUEUE_FILTERS = [
  'ALL',
  'FIRST_REVIEW',
  'READY_TO_RULE',
  'WAITING_SELLER',
  'OVERDUE',
  'APPEAL_GROUP',
  'AWAITING_APPEAL',
  'APPEAL_REVIEW',
  'FINAL_GROUP',
  'AWAITING_EXECUTION',
  'RESOLVED_REFUND',
  'RESOLVED_NO_REFUND',
] as const;

export type DisputeQueueFilter = (typeof DISPUTE_QUEUE_FILTERS)[number];

export const DISPUTE_FILTER_GROUPS = [
  {
    key: 'first-review',
    label: 'First review',
    value: 'FIRST_REVIEW' as DisputeQueueFilter,
    items: [
      ['WAITING_SELLER', 'Waiting seller'],
      ['READY_TO_RULE', 'Ready to rule'],
      ['OVERDUE', 'Overdue'],
    ] as readonly (readonly [DisputeQueueFilter, string])[],
  },
  {
    key: 'appeal',
    label: 'Appeal',
    value: 'APPEAL_GROUP' as DisputeQueueFilter,
    items: [
      ['AWAITING_APPEAL', 'Awaiting appeal'],
      ['APPEAL_REVIEW', 'Appeal review'],
    ] as readonly (readonly [DisputeQueueFilter, string])[],
  },
  {
    key: 'final',
    label: 'Final',
    value: 'FINAL_GROUP' as DisputeQueueFilter,
    items: [
      ['AWAITING_EXECUTION', 'Return / Refund'],
      ['RESOLVED_REFUND', 'Refunded'],
      ['RESOLVED_NO_REFUND', 'No refund'],
    ] as readonly (readonly [DisputeQueueFilter, string])[],
  },
] as const;

export function matchesDisputeQueueFilter(
  item: DisputeCaseView,
  filter: DisputeQueueFilter,
  nowMs: number,
): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'FIRST_REVIEW') {
    return item.issues.some((issue) => issue.status === 'ACTIVE');
  }
  if (filter === 'READY_TO_RULE') {
    return item.issues.some(
      (issue) =>
        issue.status === 'ACTIVE' && !isWaitingForSellerReply(issue, nowMs),
    );
  }
  if (filter === 'WAITING_SELLER') {
    return item.issues.some((issue) => isWaitingForSellerReply(issue, nowMs));
  }
  if (filter === 'OVERDUE') {
    return item.issues.some((issue) => issue.reviewOverdue);
  }
  if (filter === 'APPEAL_GROUP') {
    return item.issues.some(
      (issue) =>
        issue.status === 'AWAITING_APPEAL' || issue.status === 'APPEAL_REVIEW',
    );
  }
  if (filter === 'FINAL_GROUP') {
    return item.issues.some(
      (issue) =>
        issue.status === 'AWAITING_EXECUTION' ||
        issue.status === 'RESOLVED_REFUND' ||
        issue.status === 'RESOLVED_NO_REFUND',
    );
  }
  return item.issues.some((issue) => issue.status === filter);
}

export interface DisputeMessageView {
  id: string;
  issueId: string;
  actorId: string;
  party: DisputeParty;
  text: string;
  mediaIds: string[];
  createdAt: string;
}

export interface DisputeDecisionView {
  id: string;
  issueId: string;
  actorId: string;
  outcome: DisputeDecisionOutcome;
  responsibility: DisputeResponsibility;
  reason: string;
  itemPrice: number;
  refundAmount: number | null;
  decidedAt: string;
  appealUntil: string;
  finalizedAt: string | null;
  finalOutcome: DisputeDecisionOutcome | null;
  finalRefundAmount: number | null;
  finalReason: string | null;
  finalActorId: string | null;
}

export interface DisputeAppealView {
  id: string;
  decisionId: string;
  actorId: string;
  party: DisputeParty;
  reason: string;
  mediaIds: string[];
  filedAt: string;
  reviewDueAt: string;
  reviewOverdue: boolean;
}

export interface ReturnView {
  id: string;
  decisionId: string;
  orderId: string;
  productId: string;
  state: ReturnState;
  labelCode: string | null;
  instructions: string | null;
  handoverBy: string | null;
  handoverAt: string | null;
  deliveredAt: string | null;
  readyAt: string | null;
}

export interface DisputeCaseView {
  id: string;
  orderId: string;
  orderCode?: string;
  shopName?: string;
  paymentMethod?: string;
  buyerId: string;
  shopId: string;
  state: DisputeCaseState;
  createdAt: string;
  issues: DisputeIssueView[];
}

export type ReturnLabelInput = {
  instructions?: string;
  waybillCode?: string;
  parcel?: {
    weightGrams: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
  };
};

export const DISPUTE_KIND_LABELS: Record<DisputeKind, string> = {
  WRONG_ITEM: 'Wrong item',
  NOT_AS_DESCRIBED: 'Not as described',
  MISSING_ITEM: 'Missing item',
  TRANSIT_DAMAGE: 'Damaged in transit',
};

export const DISPUTE_ISSUE_STATUS_LABELS: Record<DisputeIssueState, string> = {
  ACTIVE: 'Under review',
  AWAITING_APPEAL: 'Awaiting appeal',
  APPEAL_REVIEW: 'Appeal review',
  AWAITING_EXECUTION: 'Return / Refund',
  RESOLVED_NO_REFUND: 'No refund',
  RESOLVED_REFUND: 'Refunded',
};

export const DISPUTE_ISSUE_STATUS_DESCRIPTIONS: Record<
  DisputeIssueState,
  string
> = {
  ACTIVE:
    'Seller has 1 business day to reply or accept; admin issues the first ruling within 3 business days.',
  AWAITING_APPEAL:
    'An initial ruling has been issued. Either party can submit 1 appeal within 2 business days before it becomes final.',
  APPEAL_REVIEW:
    'An appeal has been submitted. Admin conducts the final review within 2 business days.',
  AWAITING_EXECUTION:
    'The ruling is final. Complete the return handover (if required) or wait for the refund to be processed.',
  RESOLVED_NO_REFUND:
    'The dispute is closed with no refund issued and the order funds are released to the seller.',
  RESOLVED_REFUND:
    'The dispute is resolved and the approved refund has been credited to your Rewear wallet and coins.',
};

export function getDisputeIssueStatusVariant(
  status: DisputeIssueState,
  overdue?: boolean,
): 'warning' | 'info' | 'success' | 'destructive' | 'secondary' {
  if (overdue) return 'destructive';
  switch (status) {
    case 'ACTIVE':
    case 'APPEAL_REVIEW':
    case 'AWAITING_EXECUTION':
      return 'warning';
    case 'AWAITING_APPEAL':
      return 'info';
    case 'RESOLVED_REFUND':
      return 'success';
    case 'RESOLVED_NO_REFUND':
    default:
      return 'secondary';
  }
}

export const DISPUTE_OUTCOME_LABELS: Record<DisputeDecisionOutcome, string> = {
  UPHOLD_CLAIM: 'Full refund',
  REQUIRE_RETURN: 'Return & refund',
  REJECT_CLAIM: 'Rejected',
};

export function getDisputeOutcomeVariant(
  outcome: DisputeDecisionOutcome,
): 'success' | 'warning' | 'destructive' {
  switch (outcome) {
    case 'UPHOLD_CLAIM':
      return 'success';
    case 'REQUIRE_RETURN':
      return 'warning';
    case 'REJECT_CLAIM':
    default:
      return 'destructive';
  }
}

export const DISPUTE_RESPONSIBILITY_LABELS: Record<
  DisputeResponsibility,
  string
> = {
  SELLER: 'Seller',
  BUYER: 'Buyer',
  CARRIER: 'Carrier',
  UNDETERMINED: 'Undetermined',
};

export const RETURN_STATE_LABELS: Record<ReturnState, string> = {
  WAITING_LABEL: 'Awaiting return label',
  AWAITING_HANDOVER: 'Ready to ship back',
  IN_TRANSIT: 'Return in transit',
  READY: 'Return verified',
  EXPIRED: 'Return window expired',
};

export function formatIctDateTime(iso: string | null | undefined): string {
  return formatVietnamDateTime(iso);
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export function canRequestDisputeAppeal(
  status: DisputeIssueState,
  decision: DisputeDecisionView,
  appeals: DisputeAppealView[],
  party: DisputeParty,
  now: number,
) {
  if (party === 'SELLER' && decision.outcome === 'REJECT_CLAIM') return false;
  if (party === 'BUYER' && decision.outcome === 'UPHOLD_CLAIM') return false;
  return (
    (status === 'AWAITING_APPEAL' || status === 'APPEAL_REVIEW') &&
    !decision.finalizedAt &&
    Date.parse(decision.appealUntil) > now &&
    !appeals.some(
      (appeal) => appeal.decisionId === decision.id && appeal.party === party,
    )
  );
}

export async function getDisputeEvidenceUrl(
  orderId: string,
  mediaId: string,
  isAdmin = false,
) {
  const res = isAdmin
    ? await disputeControllerAdminDownload(orderId, mediaId)
    : await disputeControllerDownload(orderId, mediaId);
  return res.data.url;
}
