'use client';

import type { OrderControllerShopList200DataItem } from '@/shared/api/models';
import { useShipmentControllerShopView } from '@/shared/api/query-generated/shipments/shipments';
import { Badge } from '@/shared/components/ui/badge';
import { isAxiosError } from 'axios';

const SHIPMENT_STATE_META: Record<
  string,
  { label: string; variant: 'success' | 'secondary' | 'info' | 'warning' }
> = {
  BOOKED: { label: 'Booked', variant: 'info' },
  CANCELLED: { label: 'Cancelled', variant: 'secondary' },
  CANCEL_PENDING: { label: 'Cancelling', variant: 'warning' },
  CREATING: { label: 'Booking', variant: 'info' },
  UNKNOWN: { label: 'Checking', variant: 'warning' },
};

function getShipmentDisplayStatus(
  state?: string | null,
  providerStatus?: string | null,
): { label: string; variant: 'success' | 'secondary' | 'info' | 'warning' } | null {
  if (!state) return null;
  if (state === 'CANCELLED') return SHIPMENT_STATE_META.CANCELLED;
  switch (providerStatus) {
    case 'delivered':
      return { label: 'Delivered', variant: 'success' };
    case 'delivering':
    case 'money_collect_delivering':
      return { label: 'Out for delivery', variant: 'info' };
    case 'picked':
    case 'storing':
    case 'sorting':
    case 'transporting':
      return { label: 'In transit', variant: 'info' };
    case 'returned':
      return { label: 'Returned', variant: 'warning' };
    case 'return':
    case 'returning':
    case 'return_transporting':
    case 'return_sorting':
    case 'waiting_to_return':
      return { label: 'Returning', variant: 'warning' };
    case 'cancel':
      return { label: 'Cancelled', variant: 'secondary' };
    default:
      return (
        SHIPMENT_STATE_META[state] ?? {
          label: state.toLowerCase(),
          variant: 'info',
        }
      );
  }
}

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
  const shipmentStateMeta = getShipmentDisplayStatus(
    shipment?.state,
    shipment?.providerStatus,
  );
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
        <p className="text-xs font-semibold">Carrier shipment</p>
        {shipmentStateMeta && (
          <Badge variant={shipmentStateMeta.variant}>
            {shipmentStateMeta.label}
          </Badge>
        )}
      </div>

      {shipmentQuery.isPending ? (
        <p className="text-rewear-muted text-xs">Checking shipment status…</p>
      ) : shipment ? (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-rewear-muted">Tracking code</span>
            <div className="flex items-center gap-2.5">
              <span className="font-semibold">
                {shipment.orderCode ?? '—'}
              </span>
              {shipment.orderCode &&
                (order.status === 'preparing' ||
                  order.status === 'shipping') && (
                  <a
                    href={`/demo/shipper?code=${encodeURIComponent(shipment.orderCode)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rewear-muted hover:text-rewear-text text-[11px] font-semibold underline"
                  >
                    Simulate ↗
                  </a>
                )}
            </div>
          </div>

          {canPrintLabel && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={onPrintLabel}
                className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
              >
                {busy ? 'Loading label…' : 'Print A5 label'}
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
          <p>Could not load carrier shipment details.</p>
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
            No carrier shipment booked yet. Create a shipment using the order&apos;s
            quoted parcel dimensions to generate a tracking code and A5 shipping
            label.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={onCreateShipment}
            className="bg-rewear-accent text-rewear-text min-h-10 cursor-pointer px-4 text-xs font-semibold disabled:opacity-50"
          >
            {busy ? 'Creating shipment…' : 'Book carrier'}
          </button>
        </div>
      ) : (
        <p className="text-rewear-muted text-xs">
          No carrier shipment recorded.
        </p>
      )}
    </div>
  );
}
