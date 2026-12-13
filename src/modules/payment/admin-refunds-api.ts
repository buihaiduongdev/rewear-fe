import { axiosClient } from '@/shared/api/axios-client';
import z from 'zod';

export const REFUND_STATE = {
  COMPLETED: 'COMPLETED',
  REVIEW_REQUIRED: 'REVIEW_REQUIRED',
} as const;

const refundStateSchema = z.enum(REFUND_STATE);
export type RefundState = z.infer<typeof refundStateSchema>;

const listResponseSchema = z.object({
  data: z.object({
    refunds: z.array(
      z.object({
        paymentId: z.uuid(),
        checkoutId: z.uuid(),
        provider: z.enum(['PAYOS', 'MOMO']),
        providerTransId: z.string().nullable(),
        amount: z.number().int().nonnegative().nullable(),
        state: refundStateSchema,
        createdAt: z.iso.datetime(),
      }),
    ),
  }),
});

export const adminPaymentRefundApi = {
  async list(state?: RefundState, signal?: AbortSignal) {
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
};
