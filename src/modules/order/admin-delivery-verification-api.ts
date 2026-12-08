import { axiosClient } from '@/shared/api/axios-client';
import z from 'zod';

const queueSchema = z.object({
  data: z.object({
    items: z.array(
      z.object({
        id: z.uuid(),
        orderCode: z.string(),
        shopName: z.string(),
        trackingCode: z.string().nullable(),
        createdAt: z.iso.datetime(),
        observedAt: z.iso.datetime(),
      }),
    ),
    nextOffset: z.number().int().nonnegative().nullable(),
  }),
});

export type PendingDelivery = z.output<
  typeof queueSchema
>['data']['items'][number];

export async function getPendingDeliveries(
  offset: number,
  signal?: AbortSignal,
) {
  const response = await axiosClient.get<never, unknown>(
    '/admin/orders/delivery-verifications',
    {
      params: { offset },
      signal,
    },
  );
  return queueSchema.parse(response).data;
}

export async function verifyDelivery(
  id: string,
  input: {
    deliveredAt: string;
    reason: string;
    evidence: string;
  },
) {
  await axiosClient.post(`/admin/orders/${id}/delivery-verification`, input);
}
