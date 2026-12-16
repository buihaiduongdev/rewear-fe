import {
  disputeControllerAdminDownload,
  disputeControllerDownload,
  disputeControllerUpload,
} from '@/shared/api/generated/disputes/disputes';
import { uploadPrivateMedia } from '@/shared/api/private-media';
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
export type DisputeEvidenceTag =
  | 'ISSUE'
  | 'UNBOX'
  | 'PARCEL'
  | 'LABEL'
  | 'RECEIVED_ITEMS'
  | 'DAMAGE'
  | 'PACKING'
  | 'RETURN_ITEM'
  | 'RETURN_PARCEL'
  | 'RETURN_LABEL';

export interface DisputeEvidenceView {
  id: string;
  mimeType: string;
  sizeBytes: number;
  tags: string[];
}

export interface DisputeIssueView {
  id: string;
  caseId: string;
  productId: string;
  productTitle?: string;
  kind: DisputeKind;
  description: string;
  evidenceIds: string[];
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
  evidenceIds: string[];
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
  evidenceIds: string[];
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
  return formatVietnamDateTime(iso, { suffix: 'ICT' });
}

export function shortId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}

export async function attachDisputeEvidence(
  orderId: string,
  file: File,
  tags: DisputeEvidenceTag[],
): Promise<DisputeEvidenceView> {
  const mediaId = await uploadPrivateMedia(file);
  const res = await disputeControllerUpload(orderId, { mediaId, tags });
  return res.data as unknown as DisputeEvidenceView;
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

export async function openDisputeEvidenceDownload(
  evidenceId: string,
  isAdmin = false,
) {
  const res = isAdmin
    ? await disputeControllerAdminDownload(evidenceId)
    : await disputeControllerDownload(evidenceId);
  window.open(res.data.url, '_blank', 'noopener,noreferrer');
}
