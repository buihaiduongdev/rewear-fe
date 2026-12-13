import {
  attachDisputeEvidence,
  type DisputeEvidenceTag,
  type DisputeKind,
} from '@/modules/disputes/api';
import { disputeControllerOpen } from '@/shared/api/query-generated/disputes/disputes';

export type OrderIssueInput = {
  productId: string;
  kind: DisputeKind;
  description: string;
  files: File[];
  tags: DisputeEvidenceTag[];
};

export async function reportOrderIssue(id: string, input: OrderIssueInput) {
  const evidenceIds: string[] = [];
  for (const file of input.files) {
    const evidence = await attachDisputeEvidence(id, file, input.tags);
    evidenceIds.push(evidence.id);
  }
  await disputeControllerOpen(id, {
    productId: input.productId,
    kind: input.kind,
    description: input.description.trim(),
    evidenceIds,
  });
}
