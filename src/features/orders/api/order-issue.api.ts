import type {
  DisputeControllerOpenBodyKind,
  DisputeControllerUploadBodyMimeType,
  DisputeControllerUploadBodyTagsItem,
} from '@/shared/api/models';
import {
  disputeControllerConfirm,
  disputeControllerOpen,
  disputeControllerUpload,
} from '@/shared/api/query-generated/disputes/disputes';

export type OrderIssueInput = {
  productId: string;
  kind: DisputeControllerOpenBodyKind;
  description: string;
  files: File[];
  tags: DisputeControllerUploadBodyTagsItem[];
};

async function uploadOrderEvidence(
  id: string,
  files: File[],
  tags: DisputeControllerUploadBodyTagsItem[],
) {
  const evidenceIds: string[] = [];
  for (const file of files) {
    const { data: ticket } = await disputeControllerUpload(id, {
      mimeType: file.type as DisputeControllerUploadBodyMimeType,
      sizeBytes: file.size,
      tags,
    });
    const response = await fetch(ticket.uploadUrl, {
      method: ticket.method,
      headers: ticket.headers,
      body: file,
    });
    if (!response.ok)
      throw new Error('Could not upload evidence. Please try again.');
    await disputeControllerConfirm(ticket.id, {});
    evidenceIds.push(ticket.id);
  }
  return evidenceIds;
}

export async function reportOrderIssue(id: string, input: OrderIssueInput) {
  const evidenceIds = await uploadOrderEvidence(id, input.files, input.tags);
  await disputeControllerOpen(id, {
    productId: input.productId,
    kind: input.kind,
    description: input.description.trim(),
    evidenceIds,
  });
}
