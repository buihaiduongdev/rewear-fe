import {
  ShippingEstimateForOrder,
  useShippingEstimateState,
} from '@/features/checkout/components/ShippingEstimate';
import type { ShippingQuote } from '@/features/checkout/utils/shipping-estimate-state';
import type { CheckoutControllerQuote200Data } from '@/shared/api/models';
import { formatPrice } from '@/shared/utils/product';
import {
  getDefaultNormalizer,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { expect, it } from 'vitest';

type Quote = CheckoutControllerQuote200Data;

it('displays a shipping fee when the backend returns AVAILABLE', () => {
  const quote: ShippingQuote = {
    status: 'AVAILABLE',
    orders: [
      {
        orderId: 'first-order',
        status: 'AVAILABLE',
        fee: 20900,
        estimatedDeliveryAt: null,
        reason: null,
      },
    ],
    totalShippingFee: 20900,
    grandTotal: 120900,
  };
  const { result } = renderHook(() => useShippingEstimateState(quote, 'HELD'));
  render(
    <ShippingEstimateForOrder
      quote={quote}
      state={result.current}
      orderId="first-order"
    />,
  );
  expect(result.current.complete).toBe(true);
  expect(
    screen.getByText(formatPrice(20900), {
      normalizer: getDefaultNormalizer({ collapseWhitespace: false }),
    }),
  ).toBeInTheDocument();
});
it('shows a ready quote returned by the checkout API', () => {
  const { result, rerender } = renderHook(
    ({ quote }: { quote: Quote | undefined }) =>
      useShippingEstimateState(quote, 'HELD'),
    { initialProps: { quote: undefined as Quote | undefined } },
  );
  const quotedAt = new Date().toISOString();
  rerender({
    quote: {
      status: 'READY',
      environment: 'SANDBOX',
      carrier: 'GHN',
      parcelMethod: 'BOUNDING_STACK_V1',
      quotedAt,
      orders: [],
      totalShippingFee: 20900,
      grandTotal: 120900,
      currency: 'VND',
      paymentReady: false,
    },
  });
  expect(result.current.complete).toBe(true);
});
