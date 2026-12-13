import type {
  CheckoutControllerFind200,
  CheckoutControllerQuote200Data,
} from '@/shared/api/models';

type Checkout = CheckoutControllerFind200['data'];
type GeneratedQuoteOrder = CheckoutControllerQuote200Data['orders'][number];

export type ShippingQuote = Pick<
  CheckoutControllerQuote200Data,
  'totalShippingFee' | 'grandTotal'
> & {
  status: CheckoutControllerQuote200Data['status'] | 'AVAILABLE';
  orders: (Pick<
    GeneratedQuoteOrder,
    'orderId' | 'fee' | 'estimatedDeliveryAt' | 'reason'
  > & { status: GeneratedQuoteOrder['status'] | 'AVAILABLE' })[];
};

export function getShippingEstimateState(
  quote: ShippingQuote | undefined,
  status: Checkout['status'],
) {
  const invalid = !!quote && status !== 'HELD';
  const ready = quote?.status === 'READY' || quote?.status === 'AVAILABLE';
  const fresh = !invalid && (ready || quote?.status === 'PARTIAL');
  return {
    fresh,
    complete: fresh && ready,
    pending: false,
    invalid,
  };
}
