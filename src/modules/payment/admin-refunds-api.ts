import { axiosClient } from '@/shared/api/axios-client';
import z from 'zod';

export const REFUND_STATE = {
  QUEUED: 'QUEUED',
  UNKNOWN: 'UNKNOWN',
  COMPLETED: 'COMPLETED',
  REVIEW_REQUIRED: 'REVIEW_REQUIRED',
} as const;

export const REFUND_RESOLUTION_ACTION = {
  CREDIT_WALLET: 'CREDIT_WALLET',
  MANUAL_TRANSFER: 'MANUAL_TRANSFER',
} as const;

export type RefundState = (typeof REFUND_STATE)[keyof typeof REFUND_STATE];
export const REFUND_RESOLUTION_NOTE_MAX_LENGTH = 1000;
export const REFUND_BANK_REFERENCE_MAX_LENGTH = 200;

const optionalTrimmedText = (maxLength: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() || undefined : value),
    z.string().max(maxLength).optional(),
  );

export const refundResolutionSchema = z
  .strictObject({
    action: z.enum(REFUND_RESOLUTION_ACTION),
    note: optionalTrimmedText(REFUND_RESOLUTION_NOTE_MAX_LENGTH),
    bankReference: optionalTrimmedText(REFUND_BANK_REFERENCE_MAX_LENGTH),
  })
  .refine(
    (input) =>
      input.action !== REFUND_RESOLUTION_ACTION.MANUAL_TRANSFER ||
      Boolean(input.note || input.bankReference),
    {
      path: ['note'],
      message: 'Manual transfer resolution requires a note or bank reference',
    },
  );

export type RefundResolutionInput = z.output<typeof refundResolutionSchema>;

const refundStateSchema = z.enum(REFUND_STATE);
const adminPaymentRefundSchema = z.object({
  id: z.uuid(),
  paymentId: z.uuid(),
  checkoutId: z.uuid().nullable().default(null),
  buyerId: z.uuid().nullable().default(null),
  provider: z.enum(['PAYOS', 'MOMO']).default('PAYOS'),
  providerTransId: z.string(),
  amount: z.number().int(),
  reason: z.literal('LATE_OR_INVALID_CAPTURE'),
  state: refundStateSchema,
  resolutionMethod: z
    .enum(['MOMO_REFUND', 'WALLET_CREDIT', 'MANUAL_TRANSFER'])
    .nullable()
    .default(null),
  resolutionNote: z.string().nullable().default(null),
  resolvedById: z.uuid().nullable().default(null),
  resolvedAt: z.iso.datetime().nullable().default(null),
  alertedAt: z.iso.datetime().nullable().default(null),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type AdminPaymentRefund = z.output<typeof adminPaymentRefundSchema>;

const listResponseSchema = z.object({
  data: z.object({ refunds: z.array(adminPaymentRefundSchema) }),
});
const resolveResponseSchema = z.object({ data: adminPaymentRefundSchema });

// axiosClient already unwraps the Axios response to the backend envelope.
export const adminPaymentRefundApi = {
  async list(
    state?: RefundState,
    signal?: AbortSignal,
  ): Promise<{ data: { refunds: AdminPaymentRefund[] } }> {
    const params =
      state === undefined
        ? undefined
        : { state: refundStateSchema.parse(state) };
    const response = await axiosClient.get<never, unknown>(
      '/admin/payments/refunds',
      { ...(params ? { params } : {}), signal },
    );
    return listResponseSchema.parse(response);
  },

  async resolve(
    id: string,
    input: RefundResolutionInput,
  ): Promise<{ data: AdminPaymentRefund }> {
    const refundId = z.uuid().parse(id);
    const payload = refundResolutionSchema.parse(input);
    const response = await axiosClient.post<never, unknown>(
      `/admin/payments/refunds/${encodeURIComponent(refundId)}/resolve`,
      payload,
    );
    return resolveResponseSchema.parse(response);
  },
};
