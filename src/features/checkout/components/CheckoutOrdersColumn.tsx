'use client';

import type { CheckoutControllerFind200 } from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatPrice } from '@/shared/utils/product';

import type {
  getShippingEstimateState,
  ShippingQuote,
} from '../utils/shipping-estimate-state';
import { ShippingEstimateForOrder } from './ShippingEstimate';

type CheckoutData = CheckoutControllerFind200['data'];
type ShippingState = ReturnType<typeof getShippingEstimateState>;

export function CheckoutOrdersColumn({
  data,
  quote,
  shippingState,
  canChangeAddress,
  onOpenAddressModal,
}: {
  data: CheckoutData;
  quote: ShippingQuote | undefined;
  shippingState: ShippingState;
  canChangeAddress: boolean;
  onOpenAddressModal: () => void;
}) {
  return (
    <div className="space-y-8 md:space-y-10">
      <section className="space-y-2">
        <h2 className="text-lg leading-6 font-semibold md:text-[28px] md:leading-[34px] md:tracking-[-0.02em]">
          Delivery address
        </h2>
        <div className="space-y-1 text-sm md:text-base">
          <p className="font-normal">
            {data.address.recipientName} · {data.address.phone}
          </p>
          <p className="text-rewear-muted">
            {data.address.addressLine1}, {data.address.wardName},{' '}
            {data.address.provinceName}
          </p>
          <div className="pt-1">
            <button
              type="button"
              disabled={!canChangeAddress}
              onClick={onOpenAddressModal}
              className="text-rewear-text cursor-pointer text-sm font-semibold hover:underline disabled:opacity-50"
            >
              Change
            </button>
          </div>
        </div>
      </section>

      {data.orders.map((order) => (
        <section key={order.id} className="space-y-4 md:space-y-[18px]">
          <h2 className="text-lg leading-6 font-semibold md:text-[28px] md:leading-[34px] md:tracking-[-0.02em]">
            {order.shopName}
          </h2>
          <div className="space-y-6">
            {order.items.map((item) => (
              <article
                key={item.productId}
                className="grid grid-cols-[80px_minmax(0,1fr)] gap-x-4 gap-y-2.5 md:grid-cols-[148px_minmax(0,1fr)] md:items-start md:gap-x-6 md:gap-y-3"
              >
                <div className="bg-rewear-soft relative aspect-[4/5] w-20 shrink-0 self-start md:w-[148px]">
                  <ProductPhoto
                    title={item.title}
                    url={item.coverUrl}
                    sizes="(min-width: 768px) 148px, 80px"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 md:gap-2.5">
                  <h3 className="text-base leading-6 md:text-[28px] md:leading-[34px] md:font-semibold md:tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  {item.size && (
                    <p className="text-rewear-muted text-sm md:text-base">
                      {item.size}
                    </p>
                  )}
                  <p className="text-base leading-6 font-semibold tabular-nums md:text-[28px] md:leading-[34px] md:tracking-[-0.02em]">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <ShippingEstimateForOrder
            quote={quote}
            state={shippingState}
            orderId={order.id}
            shopName={order.shopName}
          />
        </section>
      ))}
    </div>
  );
}
