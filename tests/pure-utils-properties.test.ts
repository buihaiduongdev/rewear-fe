import {
  canStartCheckoutPayment,
  getCheckoutTotals,
} from '@/features/checkout/utils/checkout-totals';
import type { CheckoutWithCoinsData } from '@/features/checkout/types';
import {
  formatMonthYear,
  formatVietnamDate,
  formatVietnamDateTime,
} from '@/shared/utils/date';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

describe('pure utils property invariants', () => {
  it('getCheckoutTotals preserves non-negative payableTotal, coin cap, and wallet coverage', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 50_000_000 }),
        fc.nat({ max: 500_000 }),
        fc.boolean(),
        fc.nat({ max: 10_000_000 }),
        fc.nat({ max: 50_000_000 }),
        fc.option(fc.nat({ max: 60_000_000 }), { nil: null }),
        (
          subtotal,
          shippingFee,
          quoteComplete,
          coinBalance,
          walletBalance,
          discountOverride,
        ) => {
          const data = { subtotal, coinDiscount: 0 } as CheckoutWithCoinsData;
          const quote = { grandTotal: subtotal + shippingFee } as Parameters<
            typeof getCheckoutTotals
          >[1];

          const result = getCheckoutTotals(
            data,
            quote,
            quoteComplete,
            coinBalance,
            walletBalance,
            discountOverride,
          );

          expect(result.payableTotal).toBeGreaterThanOrEqual(0);
          expect(result.maxApplicableCoins).toBeGreaterThanOrEqual(0);
          expect(result.maxApplicableCoins).toBeLessThanOrEqual(coinBalance);
          expect(result.maxApplicableCoins).toBeLessThanOrEqual(
            Math.floor(subtotal / 10),
          );
          expect(result.canCoverWithWallet).toBe(
            result.payableTotal > 0 && walletBalance >= result.payableTotal,
          );
        },
      ),
    );
  });

  it('canStartCheckoutPayment requires safe positive integer total and all readiness flags', () => {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: -100_000, max: 50_000_000 }),
        fc.boolean(),
        (enabled, reservationActive, shippingComplete, payableTotal, busy) => {
          const expected =
            enabled &&
            reservationActive &&
            shippingComplete &&
            Number.isSafeInteger(payableTotal) &&
            payableTotal > 0 &&
            !busy;
          expect(
            canStartCheckoutPayment(
              enabled,
              reservationActive,
              shippingComplete,
              payableTotal,
              busy,
            ),
          ).toBe(expected);
        },
      ),
    );
  });

  it('date formatters never throw on arbitrary strings and format valid dates', () => {
    fc.assert(
      fc.property(fc.string(), (raw) => {
        expect(typeof formatVietnamDateTime(raw)).toBe('string');
        expect(typeof formatVietnamDate(raw)).toBe('string');
        expect(typeof formatMonthYear(raw)).toBe('string');
      }),
    );

    fc.assert(
      fc.property(
        fc.date({
          min: new Date('2020-01-01T00:00:00.000Z'),
          max: new Date('2035-01-01T00:00:00.000Z'),
          noInvalidDate: true,
        }),
        (date) => {
          const iso = date.toISOString();
          expect(formatVietnamDateTime(iso).length).toBeGreaterThan(0);
          expect(formatVietnamDate(iso).length).toBeGreaterThan(0);
          expect(formatMonthYear(iso).length).toBeGreaterThan(0);
        },
      ),
    );
  });
});
