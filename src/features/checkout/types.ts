import type { CheckoutControllerFind200 } from '@/shared/api/models';

export type PaymentMethodId = 'PAYOS' | 'COD';

export type CheckoutWithCoinsData = CheckoutControllerFind200['data'] & {
  coinDiscount?: number;
  deliveryAddressId?: string;
};
