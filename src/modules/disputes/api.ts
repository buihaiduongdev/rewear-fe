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
  createdAt: string;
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
  buyerId: string;
  shopId: string;
  state: DisputeCaseState;
  createdAt: string;
  issues: DisputeIssueView[];
}

export type ReturnLabelInput = {
  instructions?: string;
} & (
  | { waybillCode: string; parcel?: never }
  | {
      waybillCode?: never;
      parcel: {
        weightGrams: number;
        lengthCm: number;
        widthCm: number;
        heightCm: number;
      };
    }
);

export const DISPUTE_KIND_LABELS: Record<DisputeKind, string> = {
  WRONG_ITEM: 'Wrong item',
  NOT_AS_DESCRIBED: 'Not as described',
  MISSING_ITEM: 'Missing item',
  TRANSIT_DAMAGE: 'Damaged in transit',
};

export const DISPUTE_ISSUE_STATUS_LABELS: Record<DisputeIssueState, string> = {
  ACTIVE: 'Under review',
  AWAITING_APPEAL: 'Decision issued · Appeal window',
  APPEAL_REVIEW: 'Appeal under review',
  AWAITING_EXECUTION: 'Awaiting return / refund',
  RESOLVED_NO_REFUND: 'Closed · No refund',
  RESOLVED_REFUND: 'Resolved · Refunded',
};

export const DISPUTE_ISSUE_STATUS_DESCRIPTIONS: Record<
  DisputeIssueState,
  string
> = {
  ACTIVE:
    'The seller is responding to your report and an admin is reviewing the submitted evidence.',
  AWAITING_APPEAL:
    'An initial ruling has been issued. Either party can submit an appeal within 2 business days before it becomes final.',
  APPEAL_REVIEW:
    'An appeal has been submitted and an admin is conducting the final review.',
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
  UPHOLD_CLAIM: 'Approve refund (no return)',
  REQUIRE_RETURN: 'Require return before refund',
  REJECT_CLAIM: 'Reject claim',
};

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
