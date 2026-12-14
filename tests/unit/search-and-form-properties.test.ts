import { createCodReceiptFormSchema } from '@/features/admin/cod-receipts/utils/parse-cod-receipt-form';
import { getPageNumbers } from '@/features/home/utils/catalog-pagination';
import {
  buildCatalogFindAllParams,
  formatPriceFilterLabel,
  parseOptionalPositiveInt,
  serializeCatalogPath,
} from '@/features/home/utils/catalog-query.util';
import {
  createWithdrawalSchema,
  getWithdrawalBlockedReason,
} from '@/features/seller/funds/utils/seller-funds.util';
import { slugify } from '@/features/seller/onboarding/utils/shop-slug.util';
import { packageFormSchema } from '@/features/seller/shipping-package/utils/parse-package-form';
import {
  buildCoinRows,
  buildWalletRows,
} from '@/features/wallet/utils/wallet-ledger.util';
import { parseAsOffset, parseAsPage } from '@/shared/utils/search-params.util';
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

const isoDate = fc
  .date({
    min: new Date('2020-01-01T00:00:00.000Z'),
    max: new Date('2035-01-01T00:00:00.000Z'),
    noInvalidDate: true,
  })
  .map((d) => d.toISOString());

const isSortedDesc = (rows: { createdAt: string }[]) =>
  rows.every(
    (row, i) =>
      i === 0 ||
      new Date(rows[i - 1].createdAt).getTime() >=
        new Date(row.createdAt).getTime(),
  );

describe('search-params parsers', () => {
  it('parseAsPage round-trips positive safe integers and rejects below the minimum', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }), (n) => {
        expect(parseAsPage.parse(String(n))).toBe(n);
        expect(parseAsPage.serialize(n)).toBe(String(n));
      }),
    );
    expect(parseAsPage.parse('0')).toBeNull();
  });

  it('parseAsOffset accepts non-negative integers and rejects negatives / non-digits', () => {
    fc.assert(
      fc.property(fc.nat(), (n) => {
        expect(parseAsOffset.parse(String(n))).toBe(n);
      }),
    );
    fc.assert(
      fc.property(fc.integer({ min: -1_000_000, max: -1 }), (n) => {
        expect(parseAsOffset.parse(String(n))).toBeNull();
        expect(parseAsPage.parse(String(n))).toBeNull();
      }),
    );
    fc.assert(
      fc.property(
        fc.string().filter((s) => !/^\d+$/.test(s)),
        (s) => {
          expect(parseAsOffset.parse(s)).toBeNull();
          expect(parseAsPage.parse(s)).toBeNull();
        },
      ),
    );
  });
});

describe('catalog query utils', () => {
  it('parseOptionalPositiveInt returns positive safe integers and null otherwise', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }), (n) => {
        expect(parseOptionalPositiveInt(String(n))).toBe(n);
      }),
    );
    fc.assert(
      fc.property(fc.integer({ min: -1_000_000, max: 0 }), (n) => {
        expect(parseOptionalPositiveInt(String(n))).toBeNull();
      }),
    );
    expect(parseOptionalPositiveInt(undefined)).toBeNull();
    expect(parseOptionalPositiveInt('')).toBeNull();
    expect(parseOptionalPositiveInt('abc')).toBeNull();
  });

  it('buildCatalogFindAllParams always yields page >= 1 and limit > 0', () => {
    fc.assert(
      fc.property(
        fc.record({
          search: fc.string(),
          categoryId: fc.string(),
          shopId: fc.string(),
          provinceId: fc.oneof(fc.string(), fc.nat().map(String)),
          size: fc.string(),
          condition: fc.string(),
          minPrice: fc.oneof(fc.constant(''), fc.nat().map(String)),
          maxPrice: fc.oneof(fc.constant(''), fc.nat().map(String)),
          sortBy: fc.string(),
          page: fc.integer({ min: -10, max: 1000 }),
          limit: fc.integer({ min: -10, max: 100 }),
        }),
        fc.integer({ min: 1, max: 100 }),
        (values, defaultLimit) => {
          const params = buildCatalogFindAllParams(values, defaultLimit);
          expect(params.page).toBeGreaterThanOrEqual(1);
          expect(params.limit).toBeGreaterThan(0);
          if (values.page > 0) expect(params.page).toBe(values.page);
          if (values.limit <= 0) expect(params.limit).toBe(defaultLimit);
          if (!values.minPrice && !values.maxPrice) {
            expect(params['filter.price']).toBeUndefined();
          }
        },
      ),
    );
  });

  it('serializeCatalogPath always targets /products and omits empty queries', () => {
    expect(serializeCatalogPath({}, 12)).toBe('/products');
    fc.assert(
      fc.property(
        fc.string(),
        fc.integer({ min: 1, max: 500 }),
        (search, page) => {
          const path = serializeCatalogPath({ search, page }, 12);
          expect(path.startsWith('/products')).toBe(true);
        },
      ),
    );
  });

  it('formatPriceFilterLabel reflects which bounds are supplied', () => {
    fc.assert(
      fc.property(fc.nat(), fc.nat(), (min, max) => {
        expect(formatPriceFilterLabel(String(min), String(max))).toContain('–');
        expect(formatPriceFilterLabel(String(min))).toMatch(/^From /);
        expect(formatPriceFilterLabel(undefined, String(max))).toMatch(
          /^Up to /,
        );
      }),
    );
  });

  it('getPageNumbers is bounded, ordered, and always includes first, last and current pages', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 500 }).chain((total) =>
          fc.record({
            total: fc.constant(total),
            current: fc.integer({ min: 1, max: total }),
          }),
        ),
        ({ total, current }) => {
          const pages = getPageNumbers(current, total);
          const numbers = pages.filter((p): p is number => p !== 'ellipsis');
          expect(pages.length).toBeLessThanOrEqual(7);
          expect(numbers[0]).toBe(1);
          expect(numbers.at(-1)).toBe(total);
          expect(numbers).toContain(current);
          expect(numbers.every((n) => n >= 1 && n <= total)).toBe(true);
          expect(numbers.every((n, i) => i === 0 || n > numbers[i - 1])).toBe(
            true,
          );
        },
      ),
    );
  });
});

describe('COD receipt form schema', () => {
  const base = { bankReference: 'REF-1', evidence: 'Bank statement line' };

  it('accepts exactly the cash/fee pairs that are positive and within the remaining balance', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 5_000_000 }),
        fc.nat({ max: 500_000 }),
        fc.nat({ max: 5_000_000 }),
        (cash, fee, remaining) => {
          const result = createCodReceiptFormSchema(remaining).safeParse({
            ...base,
            cashAmount: String(cash),
            feeDeducted: String(fee),
          });
          expect(result.success).toBe(cash > 0 && cash + fee <= remaining);
          if (result.success) {
            expect(result.data.input.cashAmount).toBe(cash);
            expect(result.data.input.feeDeducted).toBe(fee);
          }
        },
      ),
    );
  });

  it('rejects any amount that is not digits only', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => !/^\d+$/.test(s.trim())),
        (cashAmount) => {
          const result = createCodReceiptFormSchema(1_000_000).safeParse({
            ...base,
            cashAmount,
            feeDeducted: '0',
          });
          expect(result.success).toBe(false);
        },
      ),
    );
  });
});

describe('package form schema', () => {
  it('accepts in-range dimensions given as numbers or digit strings', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50_000 }),
        fc.integer({ min: 1, max: 200 }),
        fc.integer({ min: 1, max: 200 }),
        fc.integer({ min: 1, max: 200 }),
        fc.boolean(),
        (weightGrams, lengthCm, widthCm, heightCm, asString) => {
          const wrap = (n: number) => (asString ? String(n) : n);
          const result = packageFormSchema.safeParse({
            weightGrams: wrap(weightGrams),
            lengthCm: wrap(lengthCm),
            widthCm: wrap(widthCm),
            heightCm: wrap(heightCm),
          });
          expect(result.success).toBe(true);
        },
      ),
    );
  });

  it('rejects zero, negative and oversized values', () => {
    const valid = { weightGrams: 500, lengthCm: 20, widthCm: 20, heightCm: 20 };
    fc.assert(
      fc.property(
        fc.constantFrom('weightGrams', 'lengthCm', 'widthCm', 'heightCm'),
        fc.oneof(
          fc.integer({ min: -1000, max: 0 }),
          fc.integer({ min: 50_001, max: 100_000 }),
        ),
        (field, value) => {
          const result = packageFormSchema.safeParse({
            ...valid,
            [field]: value,
          });
          expect(result.success).toBe(false);
        },
      ),
    );
  });
});

describe('wallet ledger builders', () => {
  it('buildWalletRows keeps every entry and sorts newest first', () => {
    const entry = fc.record({
      id: fc.uuid(),
      orderId: fc.option(fc.uuid(), { nil: null }),
      reason: fc.constantFrom('ORDER_CANCELLED', 'LATE_PAYMENT_REFUND', 'X_Y'),
      amount: fc.nat({ max: 10_000_000 }),
      coinAmount: fc.option(fc.nat({ max: 1000 }), { nil: undefined }),
      createdAt: isoDate,
    });
    fc.assert(
      fc.property(
        fc.array(entry, { maxLength: 15 }),
        fc.array(entry, { maxLength: 15 }),
        (credits, disputeRefunds) => {
          const rows = buildWalletRows({
            credits,
            disputeRefunds,
          } as never);
          expect(rows).toHaveLength(credits.length + disputeRefunds.length);
          expect(isSortedDesc(rows)).toBe(true);
        },
      ),
    );
    expect(buildWalletRows(undefined)).toEqual([]);
  });

  it('buildCoinRows emits signed rows per kind and sorts newest first', () => {
    const reward = fc.record({
      id: fc.uuid(),
      orderId: fc.uuid(),
      grantedAmount: fc.nat({ max: 5000 }),
      recoveredAmount: fc.nat({ max: 5000 }),
      evaluatedAt: fc.option(isoDate, { nil: undefined }),
      createdAt: isoDate,
    });
    const debit = fc.record({
      id: fc.uuid(),
      orderId: fc.uuid(),
      amount: fc.integer({ min: 1, max: 5000 }),
      createdAt: isoDate,
    });
    fc.assert(
      fc.property(
        fc.array(reward, { maxLength: 15 }),
        fc.array(debit, { maxLength: 15 }),
        (rewards, debits) => {
          const rows = buildCoinRows({ rewards, debits } as never);
          const expected =
            rewards.filter((r) => r.grantedAmount > 0).length +
            rewards.filter((r) => r.recoveredAmount > 0).length +
            debits.length;
          expect(rows).toHaveLength(expected);
          expect(isSortedDesc(rows)).toBe(true);
          for (const row of rows) {
            if (row.kind === 'EARN') expect(row.amount).toBeGreaterThan(0);
            else expect(row.amount).toBeLessThan(0);
          }
        },
      ),
    );
    expect(buildCoinRows(undefined)).toEqual([]);
  });
});

describe('seller funds utils', () => {
  it('createWithdrawalSchema accepts only positive whole amounts within the available balance', () => {
    fc.assert(
      fc.property(
        fc.nat({ max: 10_000_000 }),
        fc.nat({ max: 10_000_000 }),
        (amount, available) => {
          const result = createWithdrawalSchema(available).safeParse({
            amountText: ` ${amount} `,
            bankAccountId: 'bank-1',
          });
          expect(result.success).toBe(amount > 0 && amount <= available);
          if (result.success) expect(result.data.amount).toBe(amount);
        },
      ),
    );
  });

  it('createWithdrawalSchema rejects non-digit text and missing bank account', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => !/^\d+$/.test(s.trim())),
        (amountText) => {
          expect(
            createWithdrawalSchema(1_000_000).safeParse({
              amountText,
              bankAccountId: 'bank-1',
            }).success,
          ).toBe(false);
        },
      ),
    );
    expect(
      createWithdrawalSchema(1000).safeParse({
        amountText: '10',
        bankAccountId: '',
      }).success,
    ).toBe(false);
  });

  it('getWithdrawalBlockedReason prioritises active payouts, then account, then balance', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom('PENDING', 'PROCESSING', 'PAID', 'FAILED'), {
          maxLength: 6,
        }),
        fc.boolean(),
        fc.integer({ min: -1000, max: 1_000_000 }),
        (statuses, hasAccount, available) => {
          const reason = getWithdrawalBlockedReason({
            payouts: statuses.map((status) => ({ status })) as never,
            defaultAccount: hasAccount ? ({ id: 'a' } as never) : undefined,
            available,
          });
          const active = statuses.some(
            (s) => s === 'PENDING' || s === 'PROCESSING',
          );
          if (active) expect(reason).toMatch(/already pending/);
          else if (!hasAccount) expect(reason).toMatch(/bank account/);
          else if (available <= 0) expect(reason).toMatch(/settlement/);
          else expect(reason).toBeNull();
        },
      ),
    );
  });
});

describe('slugify', () => {
  it('is idempotent and only emits lowercase ascii, digits and hyphens', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (text) => {
        const once = slugify(text);
        expect(once).toMatch(/^[a-z0-9-]*$/);
        expect(slugify(once)).toBe(once);
      }),
    );
  });

  it('strips Vietnamese diacritics and maps đ to d', () => {
    const viet = fc
      .array(fc.constantFrom(...'ăâđêôơưáàảãạéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵĐ '), {
        minLength: 1,
        maxLength: 30,
      })
      .map((chars) => chars.join(''));
    fc.assert(
      fc.property(viet, (text) => {
        expect(slugify(text)).toMatch(/^[a-z0-9-]*$/);
      }),
    );
    expect(slugify('Đồ cũ Sài Gòn')).toBe('do-cu-sai-gon');
  });
});
