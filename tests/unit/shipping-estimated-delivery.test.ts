import { formatEstimatedDelivery } from '@/features/checkout/utils/estimated-delivery.util';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => vi.useRealTimers());

it('displays the date supplied by GHN in Vietnam time', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-30T06:00:00Z'));
  expect(formatEstimatedDelivery('2026-12-01T17:00:00Z')).toBe('2 Dec');
});

it('does not invent a delivery date when the estimate is missing or past', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-29T18:00:00Z'));
  expect(formatEstimatedDelivery()).toBeNull();
  expect(formatEstimatedDelivery('2026-11-29T16:59:59Z')).toBeNull();
});

it('keeps a same-day estimate while the Vietnam calendar date still matches', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-30T12:00:00Z'));
  expect(formatEstimatedDelivery('2026-11-30T11:00:00Z')).toBe('30 Nov');
});
