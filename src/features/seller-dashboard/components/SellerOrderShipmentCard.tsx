'use client';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import { useShipmentControllerShopView } from '@/shared/api/query-generated/shipments/shipments';
import { formatPrice } from '@/shared/utils/product';
import { isAxiosError } from 'axios';

export function SellerOrderShipmentCard({
  shopId,
  order,
  busy,
  labelUrl,
  onCreateShipment,
  onPrintLabel,
}: {
  shopId: string;
  order: OrderControllerShopList200DataItem;
  busy: boolean;
  labelUrl?: string;
  onCreateShipment: () => void;
  onPrintLabel: () => void;
}) {
  const shipmentQuery = useShipmentControllerShopView(shopId, order.id, {
    query: {
      enabled: Boolean(shopId),
      retry: false,
      meta: { skipErrorToast: true },
    },
  });

  const shipment = shipmentQuery.data?.data;
  const simulated =
    shipment && 'simulated' in shipment && shipment.simulated === true;
  const shipmentMissing =
    isAxiosError(shipmentQuery.error) &&
    shipmentQuery.error.response?.status === 404;
  const canPrintLabel =
    shipment?.state === 'BOOKED' &&
    Boolean(shipment.orderCode) &&
    order.status === 'preparing';

  return (
    <div className="border-rewear-border bg-rewear-surface space-y-3 border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase">GHN Shipment</p>
        {shipment?.state && (
          <span className="border-rewear-border bg-rewear-soft px-2 py-0.5 font-mono text-[11px] font-semibold">
            {shipment.state}
          </span>
        )}
      </div>

      {shipmentQuery.isPending ? (
        <p className="text-rewear-muted text-xs">Checking shipment status…</p>
      ) : shipment ? (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-rewear-muted">GHN tracking code</span>
            <span className="font-mono font-semibold">
              {shipment.orderCode ??
                (simulated
                  ? 'No GHN booking (demo)'
                  : 'Pending carrier code')}
            </span>
          </div>
          {simulated && (
            <p className="rounded bg-amber-50 px-2 py-1 text-amber-950">
              Delivery status is simulated for this demo order.
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-rewear-muted">Amount to collect</span>
            <span className="font-mono font-semibold">
              {formatPrice(shipment.codAmount)}
            </span>
          </div>
          {shipment.carrierFee !== null && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-rewear-muted">Carrier fee</span>
              <span className="font-mono font-semibold">
                {formatPrice(shipment.carrierFee)}
              </span>
            </div>
          )}

          {canPrintLabel && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={onPrintLabel}
                className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
              >
                {busy ? 'Loading label…' : 'Print GHN A5 label'}
              </button>
              {labelUrl && (
                <a
                  href={labelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rewear-text text-xs font-semibold underline"
                >
                  Open A5 label PDF ↗
                </a>
              )}
            </div>
          )}
        </div>
      ) : shipmentQuery.isError && !shipmentMissing ? (
        <div className="space-y-2 text-xs" role="alert">
          <p>Could not load GHN shipment details.</p>
          <button
            type="button"
            disabled={shipmentQuery.isFetching}
            onClick={() => void shipmentQuery.refetch()}
            className="cursor-pointer font-semibold underline disabled:opacity-50"
          >
            Retry shipment status
          </button>
        </div>
      ) : order.status === 'preparing' ? (
        <div className="space-y-3 text-xs">
          <p className="text-rewear-muted leading-5">
            No GHN shipment booked yet. Create a shipment using the order&apos;s
            quoted parcel dimensions to generate a tracking code and A5 shipping
            label.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={onCreateShipment}
            className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
          >
            {busy ? 'Creating shipment…' : 'Book GHN shipment'}
          </button>
        </div>
      ) : (
        <p className="text-rewear-muted text-xs">
          Shipment details unavailable.
        </p>
      )}
    </div>
  );
}
