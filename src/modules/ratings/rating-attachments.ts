export const REVIEW_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
];
export const MAX_REVIEW_FILES = 6;

export type ReviewAttachment = { id: string; url: string; mimeType: string };

export function getReviewAttachments(rating: object): ReviewAttachment[] {
  return (rating as { attachments?: ReviewAttachment[] }).attachments ?? [];
}

export function isReviewFile(file: File): boolean {
  const limit = file.type.startsWith('video/') ? 50 : 10;
  return (
    REVIEW_MIME_TYPES.includes(file.type) &&
    file.size > 0 &&
    file.size <= limit * 1024 * 1024
  );
}
