import { CopyButton } from '@/shared/components/ui/copy-button';
import { getShipmentDisplayStatus } from '@/shared/utils/shipment-status';

import type { useOrderActions } from '../hooks/use-order-actions';

export function BuyerOrderShipment({
  addressLines,
  showShipment,
  shipment,
  label,
  deliveryEvidence,
}: {
  addressLines: string[];
  showShipment: boolean;
  shipment: ReturnType<typeof useOrderActions>['shipment'];
  label: string;
  deliveryEvidence?: string | null;
}) {
  if (addressLines.length === 0 && !showShipment) return null;

  const isImageProof = Boolean(
    deliveryEvidence && /^https?:\/\//i.test(deliveryEvidence),
  );
  const carrierStatusLabel = shipment.data?.data.providerStatus
    ? (getShipmentDisplayStatus(
        shipment.data.data.state,
        shipment.data.data.providerStatus,
      )?.label ?? shipment.data.data.providerStatus.replaceAll('_', ' '))
    : null;

  return (
    <section className="bg-rewear-soft space-y-4 p-5">
      <h2 className="text-xl font-semibold">Delivery</h2>

      <div
        className={
          showShipment && addressLines.length > 0
            ? 'grid gap-6 md:grid-cols-2'
            : 'space-y-4'
        }
      >
        {addressLines.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-rewear-muted text-xs font-semibold tracking-wide uppercase">
              Address
            </h3>
            <div className="space-y-0.5 text-sm leading-6">
              {addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}

        {showShipment && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1.5">
              <h3 className="text-rewear-muted text-xs font-semibold tracking-wide uppercase">
                Shipment
              </h3>
              {shipment.isPending ? (
                <p role="status" className="text-sm">
                  Loading delivery information…
                </p>
              ) : shipment.isError ? (
                <p className="text-sm">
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
                <dl className="space-y-1.5 text-sm">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <dt className="text-rewear-muted w-32 shrink-0 text-xs">
                      Carrier status
                    </dt>
                    <dd className="font-medium">
                      {carrierStatusLabel ?? label}
                    </dd>
                  </div>
                  {shipment.data?.data.orderCode && (
                    <div className="flex flex-wrap items-center gap-x-2">
                      <dt className="text-rewear-muted w-32 shrink-0 text-xs">
                        Tracking number
                      </dt>
                      <dd className="inline-flex items-center gap-1.5 font-medium">
                        <span>{shipment.data.data.orderCode}</span>
                        <CopyButton
                          value={shipment.data.data.orderCode}
                          label="tracking number"
                        />
                      </dd>
                    </div>
                  )}
                  {deliveryEvidence && !isImageProof && (
                    <div className="flex flex-wrap items-center gap-x-2">
                      <dt className="text-rewear-muted w-32 shrink-0 text-xs">
                        Delivery proof
                      </dt>
                      <dd className="text-rewear-muted text-xs">No proof</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            {isImageProof && deliveryEvidence && (
              <div className="shrink-0 space-y-1.5">
                <p className="text-rewear-muted text-xs font-medium">
                  Delivery proof
                </p>
                <a
                  href={deliveryEvidence}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-rewear-border block w-fit overflow-hidden border bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={deliveryEvidence}
                    alt="Proof of delivery"
                    className="h-24 w-36 object-cover transition-opacity hover:opacity-90"
                  />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
