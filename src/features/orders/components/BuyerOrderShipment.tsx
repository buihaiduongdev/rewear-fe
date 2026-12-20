import { CopyButton } from '@/shared/components/ui/copy-button';
import { getShipmentDisplayStatus } from '@/shared/utils/shipment-status';

import type { useOrderActions } from '../hooks/use-order-actions';

export function BuyerOrderShipment({
  shipment,
  label,
}: {
  shipment: ReturnType<typeof useOrderActions>['shipment'];
  label: string;
}) {
  return (
    <section className="bg-rewear-soft space-y-3 p-5">
      <h2 className="text-xl font-semibold">Delivery</h2>
      {shipment.isPending ? (
        <p role="status">Loading delivery information…</p>
      ) : shipment.isError ? (
        <p>
          Delivery information is unavailable.{' '}
          <button
            type="button"
            className="underline"
            onClick={() => void shipment.refetch()}
          >
            Retry
          </button>
        </p>
      ) : (
        <>
          <p>{label}</p>
          {shipment.data?.data.orderCode && (
            <p className="inline-flex items-center gap-1.5">
              <span>Tracking number: {shipment.data.data.orderCode}</span>
              <CopyButton
                value={shipment.data.data.orderCode}
                label="tracking number"
              />
            </p>
          )}
          {shipment.data?.data.providerStatus && (
            <p className="text-rewear-muted text-sm">
              Carrier status:{' '}
              {getShipmentDisplayStatus(
                shipment.data.data.state,
                shipment.data.data.providerStatus,
              )?.label ?? shipment.data.data.providerStatus.replaceAll('_', ' ')}
            </p>
          )}
        </>
      )}
    </section>
  );
}
