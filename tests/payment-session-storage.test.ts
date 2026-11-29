import * as payment from '@/modules/payment/payment-session';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const session = {
  paymentId: 'payment-1',
  checkoutId: 'checkout-1',
  provider: 'PAYOS' as const,
  amount: 100000,
};

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('payment session persistence', () => {
  it('persists an account and checkout scoped pending request until explicitly cleared', () => {
    payment.savePendingPaymentRequest('alice', 'checkout-1', {
      provider: 'MOMO',
      failedPaymentId: 'failed-1',
    });
    expect(payment.readPendingPaymentRequest('alice', 'checkout-1')).toEqual({
      provider: 'MOMO',
      failedPaymentId: 'failed-1',
    });
    expect(payment.readPendingPaymentRequest('bob', 'checkout-1')).toBeNull();
    expect(payment.readPendingPaymentRequest('alice', 'checkout-2')).toBeNull();
    expect(
      payment.readPendingPaymentRequest(undefined, 'checkout-1'),
    ).toBeNull();
    payment.clearPendingPaymentRequest('alice', 'checkout-1');
    expect(payment.readPendingPaymentRequest('alice', 'checkout-1')).toBeNull();
  });

  it('fails closed on corrupted or unreadable pending request storage', () => {
    payment.savePendingPaymentRequest('alice', 'checkout-1', {
      provider: 'PAYOS',
    });
    const key = sessionStorage.key(0)!;
    sessionStorage.setItem(key, '{broken');
    expect(() =>
      payment.readPendingPaymentRequest('alice', 'checkout-1'),
    ).toThrow();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() =>
      payment.readPendingPaymentRequest('alice', 'checkout-1'),
    ).toThrow();
    expect(() =>
      payment.savePendingPaymentRequest('alice', 'checkout-1', {
        provider: 'PAYOS',
      }),
    ).toThrow();
  });

  it('ignores legacy unscoped data, corrupt data and unavailable session storage', () => {
    sessionStorage.setItem('payment-session', JSON.stringify(session));
    expect(payment.readPaymentSession('alice')).toBeNull();
    sessionStorage.clear();
    payment.savePaymentSession('alice', session);
    const key = sessionStorage.key(0)!;
    for (const invalid of [
      '{',
      '{}',
      JSON.stringify({ ...session, amount: -1 }),
      JSON.stringify({ ...session, provider: 'OTHER' }),
      JSON.stringify({ ...session, paymentId: '' }),
    ]) {
      sessionStorage.setItem(key, invalid);
      expect(payment.readPaymentSession('alice')).toBeNull();
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(payment.readPaymentSession('alice')).toBeNull();
  });

  it('does not permit saving or issuing request ids without verified persistence', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
    expect(() => payment.savePaymentSession('alice', session)).toThrow();
    expect(() =>
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS'),
    ).toThrow();
    expect(() =>
      payment.savePendingPaymentRequest('alice', 'checkout-1', {
        provider: 'PAYOS',
      }),
    ).toThrow();
  });

  it('propagates storage write failures', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => payment.savePaymentSession('alice', session)).toThrow('quota');
    expect(() =>
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS'),
    ).toThrow('quota');
  });

  it('retains stable request ids and isolates account, checkout, provider and failed attempt', () => {
    const original = payment.getPaymentRequestId(
      'alice',
      'checkout-1',
      'PAYOS',
    );
    expect(original.length).toBeGreaterThan(0);
    expect(payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS')).toBe(
      original,
    );
    const retry = payment.getPaymentRequestId(
      'alice',
      'checkout-1',
      'PAYOS',
      'failed-1',
    );
    expect(retry).not.toBe(original);
    expect(
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS', 'failed-1'),
    ).toBe(retry);
    expect(
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS', 'failed-2'),
    ).not.toBe(retry);
    expect(payment.getPaymentRequestId('bob', 'checkout-1', 'PAYOS')).not.toBe(
      original,
    );
    expect(
      payment.getPaymentRequestId('alice', 'checkout-2', 'PAYOS'),
    ).not.toBe(original);
    expect(payment.getPaymentRequestId('alice', 'checkout-1', 'MOMO')).not.toBe(
      original,
    );
  });
  it('isolates accounts and matches the requested checkout', () => {
    payment.savePaymentSession('alice', session);
    expect(payment.readPaymentSession('alice', 'checkout-1')).toEqual(session);
    expect(payment.readPaymentSession('bob')).toBeNull();
    expect(payment.readPaymentSession(undefined)).toBeNull();
    expect(payment.readPaymentSession('alice', 'checkout-2')).toBeNull();
    sessionStorage.setItem('rewear:payment-session', JSON.stringify(session));
    expect(payment.readPaymentSession('bob')).toBeNull();
  });

  it.each([
    '{',
    'null',
    '{}',
    JSON.stringify({ ...session, amount: -1 }),
    JSON.stringify({ ...session, provider: 'OTHER' }),
    JSON.stringify({ ...session, paymentId: '' }),
    JSON.stringify({ ...session, amount: '100' }),
  ])('rejects corrupt or invalid stored sessions: %s', (value) => {
    payment.savePaymentSession('alice', session);
    sessionStorage.setItem(sessionStorage.key(0)!, value);
    expect(payment.readPaymentSession('alice')).toBeNull();
  });

  it('returns null when reading storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(payment.readPaymentSession('alice')).toBeNull();
  });

  it('fails closed when writes throw or do not persist', () => {
    const write = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('full');
      });
    expect(() => payment.savePaymentSession('alice', session)).toThrow();
    write.mockImplementation(() => {});
    expect(() => payment.savePaymentSession('alice', session)).toThrow();
  });
});

describe('payment request identity', () => {
  it('reuses persisted identifiers, scoped to account, checkout, provider, and failed attempt', () => {
    const first = payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS');
    expect(first).toBeTruthy();
    expect(payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS')).toBe(
      first,
    );
    expect(payment.getPaymentRequestId('bob', 'checkout-1', 'PAYOS')).not.toBe(
      first,
    );
    expect(
      payment.getPaymentRequestId('alice', 'checkout-2', 'PAYOS'),
    ).not.toBe(first);
    expect(payment.getPaymentRequestId('alice', 'checkout-1', 'MOMO')).not.toBe(
      first,
    );
    const retry = payment.getPaymentRequestId(
      'alice',
      'checkout-1',
      'PAYOS',
      'failed-1',
    );
    expect(retry).not.toBe(first);
    expect(
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS', 'failed-1'),
    ).toBe(retry);
    expect(
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS', 'failed-2'),
    ).not.toBe(retry);
  });

  it('throws when request identifiers cannot be read or persisted', () => {
    const read = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    expect(() =>
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS'),
    ).toThrow();
    read.mockRestore();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
    expect(() =>
      payment.getPaymentRequestId('alice', 'checkout-1', 'PAYOS'),
    ).toThrow();
  });
});

describe('gateway URL validation', () => {
  it.each([
    ['https://pay.payos.vn/web/123', 'PAYOS', 'https://pay.payos.vn/web/123'],
    [
      'https://test-payment.momo.vn/pay?id=1',
      'MOMO',
      'https://test-payment.momo.vn/pay?id=1',
    ],
    ['https://payment.momo.vn/pay', 'MOMO', 'https://payment.momo.vn/pay'],
    ['https://pay.payos.vn.evil.test', 'PAYOS', null],
    ['https://evil.test/pay.payos.vn', 'PAYOS', null],
    ['https://user:pass@pay.payos.vn', 'PAYOS', null],
    ['https://pay.payos.vn:8443', 'PAYOS', null],
    ['http://pay.payos.vn', 'PAYOS', null],
    ['javascript:alert(1)', 'PAYOS', null],
    ['https://payment.momo.vn', 'PAYOS', null],
    ['https://pay.payos.vn.evil.example', 'PAYOS', null],
    ['https://user:pass@pay.payos.vn', 'PAYOS', null],
    ['https://pay.payos.vn:444', 'PAYOS', null],
    [
      'https://pay.payos.vn/path?token=abc',
      'PAYOS',
      'https://pay.payos.vn/path?token=abc',
    ],
    [
      'https://test-payment.momo.vn/path',
      'MOMO',
      'https://test-payment.momo.vn/path',
    ],
    ['https://payment.momo.vn/path', 'MOMO', 'https://payment.momo.vn/path'],
    ['https://pay.payos.vn', 'MOMO', null],
    [undefined, 'PAYOS', null],
    [null, 'MOMO', null],
  ] as const)('validates %s for %s', (url, provider, expected) => {
    expect(payment.safeGatewayUrl(url, provider)).toBe(expected);
  });

  it('treats only active or unknown payment states as pending', () => {
    for (const state of ['CREATING', 'PENDING', 'UNKNOWN'])
      expect(payment.isPendingPayment(state)).toBe(true);
    for (const state of ['SUCCEEDED', 'FAILED', 'REFUNDED', undefined])
      expect(payment.isPendingPayment(state)).toBe(false);
  });
});
