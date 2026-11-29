import {
  adminPaymentRefundApi,
  refundResolutionSchema,
} from '@/modules/payment/admin-refunds-api';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/shared/api/axios-client', () => ({ axiosClient: http }));

const id = '11111111-1111-4111-8111-111111111111';
const refund = {
  id,
  paymentId: id,
  checkoutId: null,
  buyerId: null,
  provider: 'PAYOS',
  providerTransId: 'provider-123',
  amount: 25000,
  reason: 'LATE_OR_INVALID_CAPTURE',
  state: 'REVIEW_REQUIRED',
  resolutionMethod: null,
  resolutionNote: null,
  resolvedById: null,
  resolvedAt: null,
  alertedAt: null,
  createdAt: '2026-11-29T00:00:00.000Z',
  updatedAt: '2026-11-29T00:00:00.000Z',
};

beforeEach(() => vi.resetAllMocks());

describe('admin refund API', () => {
  it('parses the backend envelope and sends only the selected state with cancellation', async () => {
    const signal = new AbortController().signal;
    http.get.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: { refunds: [refund] },
    });
    await expect(
      adminPaymentRefundApi.list('REVIEW_REQUIRED', signal),
    ).resolves.toMatchObject({ data: { refunds: [refund] } });
    expect(http.get).toHaveBeenCalledWith('/admin/payments/refunds', {
      params: { state: 'REVIEW_REQUIRED' },
      signal,
    });
  });

  it('omits the state query when viewing all refunds', async () => {
    http.get.mockResolvedValue({ data: { refunds: [] } });
    await adminPaymentRefundApi.list();
    expect(http.get).toHaveBeenCalledWith('/admin/payments/refunds', {
      signal: undefined,
    });
  });

  it.each([
    { data: {} },
    { data: { refunds: {} } },
    { data: { refunds: [{ ...refund, amount: 1.5 }] } },
    { data: { refunds: [{ ...refund, state: 'PENDING' }] } },
    { data: { refunds: [{ ...refund, createdAt: 'yesterday' }] } },
    { data: { refunds: [{ ...refund, paymentId: 'not-a-uuid' }] } },
  ])('rejects a malformed list response %#', async (response) => {
    http.get.mockResolvedValue(response);
    await expect(adminPaymentRefundApi.list()).rejects.toThrow();
  });

  it('validates and normalizes a resolution before posting its UUID route', async () => {
    const completed = {
      ...refund,
      state: 'COMPLETED',
      resolutionMethod: 'MANUAL_TRANSFER',
    };
    http.post.mockResolvedValue({
      statusCode: 200,
      message: 'OK',
      data: completed,
    });
    await expect(
      adminPaymentRefundApi.resolve(id, {
        action: 'MANUAL_TRANSFER',
        note: '  confirmed  ',
        bankReference: '  ',
      }),
    ).resolves.toMatchObject({ data: completed });
    expect(http.post).toHaveBeenCalledWith(
      `/admin/payments/refunds/${id}/resolve`,
      {
        action: 'MANUAL_TRANSFER',
        note: 'confirmed',
        bankReference: undefined,
      },
    );
  });

  it.each([
    '../another',
    `${id}/other`,
    `${id}?state=COMPLETED`,
    encodeURIComponent(`${id}/other`),
  ])(
    'rejects invalid route identifiers before any request: %s',
    async (invalidId) => {
      await expect(
        adminPaymentRefundApi.resolve(invalidId, { action: 'CREDIT_WALLET' }),
      ).rejects.toThrow();
      expect(http.post).not.toHaveBeenCalled();
    },
  );

  it('rejects malformed resolution responses', async () => {
    http.post.mockResolvedValue({
      data: { ...refund, resolutionMethod: 'BANK' },
    });
    await expect(
      adminPaymentRefundApi.resolve(id, { action: 'CREDIT_WALLET' }),
    ).rejects.toThrow();
  });

  it('does not submit a manual resolution without evidence', async () => {
    await expect(
      adminPaymentRefundApi.resolve(id, {
        action: 'MANUAL_TRANSFER',
        note: '  ',
      }),
    ).rejects.toThrow();
    expect(http.post).not.toHaveBeenCalled();
  });
});

describe('refund resolution validation', () => {
  it('normalizes optional blank wallet fields to undefined', () => {
    expect(
      refundResolutionSchema.parse({
        action: 'CREDIT_WALLET',
        note: '  ',
        bankReference: '\n',
      }),
    ).toEqual({
      action: 'CREDIT_WALLET',
      note: undefined,
      bankReference: undefined,
    });
  });
  it.each([{ note: 'confirmed' }, { bankReference: 'bank-123' }])(
    'allows either kind of manual evidence',
    (evidence) => {
      expect(
        refundResolutionSchema.safeParse({
          action: 'MANUAL_TRANSFER',
          ...evidence,
        }).success,
      ).toBe(true);
    },
  );
  it.each([
    { action: 'MANUAL_TRANSFER' },
    { action: 'MANUAL_TRANSFER', note: ' \n ', bankReference: ' ' },
    { action: 'CREDIT_WALLET', note: 'a'.repeat(1001) },
    { action: 'CREDIT_WALLET', bankReference: 'a'.repeat(201) },
    { action: 'OTHER' },
  ])('rejects invalid resolution input %#', (input) => {
    expect(refundResolutionSchema.safeParse(input).success).toBe(false);
  });
  it('accepts exact limits after trimming', () => {
    expect(
      refundResolutionSchema.safeParse({
        action: 'MANUAL_TRANSFER',
        note: ` ${'a'.repeat(1000)} `,
        bankReference: 'b'.repeat(200),
      }).success,
    ).toBe(true);
  });
});
