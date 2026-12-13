import { axiosClient } from '@/shared/api/axios-client';
import z from 'zod';

const summarySchema = z.object({
  orderId: z.uuid(),
  orderCode: z.string(),
  expectedAmount: z.int().nonnegative(),
  cashReceived: z.int().nonnegative(),
  feeDeducted: z.int().nonnegative(),
});

const queueResponseSchema = z.object({
  data: z.object({
    items: z.array(summarySchema),
    nextOffset: z.int().nonnegative().nullable(),
  }),
});

const receiptResponseSchema = z.object({ data: summarySchema });

const historyEntrySchema = z.object({
  id: z.uuid(),
  orderId: z.uuid(),
  orderCode: z.string(),
  cashAmount: z.int().positive(),
  feeDeducted: z.int().nonnegative(),
  bankReference: z.string(),
  evidence: z.string(),
  hasEvidenceImage: z.boolean().optional(),
  recordedAt: z.iso.datetime(),
  actorId: z.uuid(),
  actorName: z.string().nullable(),
});

const historyResponseSchema = queueResponseSchema.extend({
  data: queueResponseSchema.shape.data.extend({
    items: z.array(historyEntrySchema),
  }),
});

export const codReceiptInputSchema = z.object({
  cashAmount: z.int().positive(),
  feeDeducted: z.int().nonnegative(),
  bankReference: z.string().trim().min(1, 'Enter the bank reference.').max(200),
  evidence: z.string().trim().min(1, 'Enter the receipt evidence.').max(2000),
  evidenceMediaId: z.uuid().optional(),
});

export type CodReceiptInput = z.infer<typeof codReceiptInputSchema>;
export type CodReceiptSummary = z.infer<typeof summarySchema>;
export type CodReceiptHistoryEntry = z.infer<typeof historyEntrySchema>;

export async function listCodReceipts(offset: number, signal?: AbortSignal) {
  const response = await axiosClient.get<never, unknown>(
    '/admin/orders/cod/receipts',
    { params: { offset }, signal },
  );
  return queueResponseSchema.parse(response).data;
}

export async function listCodReceiptHistory(
  offset: number,
  signal?: AbortSignal,
) {
  const response = await axiosClient.get<never, unknown>(
    '/admin/orders/cod/receipts/history',
    { params: { offset }, signal },
  );
  return historyResponseSchema.parse(response).data;
}

export async function recordCodReceipt(id: string, input: CodReceiptInput) {
  const response = await axiosClient.post<never, unknown>(
    `/admin/orders/${z.uuid().parse(id)}/cod/receipts`,
    codReceiptInputSchema.parse(input),
  );
  return receiptResponseSchema.parse(response).data;
}

export async function getCodReceiptEvidenceUrl(id: string) {
  const response = await axiosClient.get<never, unknown>(
    `/admin/orders/cod/receipts/${z.uuid().parse(id)}/evidence`,
  );
  return z.object({ data: z.object({ url: z.url() }) }).parse(response).data
    .url;
}
