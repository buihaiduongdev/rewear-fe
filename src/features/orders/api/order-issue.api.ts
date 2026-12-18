import { type DisputeKind } from '@/modules/disputes/api';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { disputeControllerOpen } from '@/shared/api/query-generated/disputes/disputes';

export type OrderIssueInput = {
  productId: string;
  kind: DisputeKind;
  description: string;
  files: File[];
};

export async function reportOrderIssue(id: string, input: OrderIssueInput) {
  const mediaIds: string[] = [];
  for (const file of input.files) {
    mediaIds.push(await uploadPrivateMedia(file));
  }
  await disputeControllerOpen(id, {
    productId: input.productId,
    kind: input.kind,
    description: input.description.trim(),
    mediaIds,
  });
}
