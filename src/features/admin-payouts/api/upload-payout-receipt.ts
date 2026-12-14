import { shopFinanceControllerCreateReceiptUploadTicket } from '@/shared/api/generated/shop-finance/shop-finance';

const ALLOWED_RECEIPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

type ReceiptMimeType = (typeof ALLOWED_RECEIPT_TYPES)[number];

export async function uploadPayoutReceipt(file: File): Promise<string> {
  if (!ALLOWED_RECEIPT_TYPES.includes(file.type as ReceiptMimeType)) {
    throw new Error('Receipt must be a JPG, PNG, WebP, or AVIF image.');
  }
  const ticketRes = await shopFinanceControllerCreateReceiptUploadTicket({
    mimeType: file.type as ReceiptMimeType,
    sizeBytes: file.size,
  });
  const ticket = ticketRes.data;
  const uploadRes = await fetch(ticket.uploadUrl, {
    method: ticket.method,
    headers: {
      ...ticket.headers,
      'Content-Type': file.type,
    },
    body: file,
  });
  if (!uploadRes.ok) {
    throw new Error('Failed to upload UNC receipt image to storage.');
  }
  return ticket.id;
}
