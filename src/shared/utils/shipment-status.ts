export type ShipmentBadgeVariant = 'success' | 'secondary' | 'info' | 'warning';

const SHIPMENT_STATE_META: Record<
  string,
  { label: string; variant: ShipmentBadgeVariant }
> = {
  BOOKED: { label: 'Ready for pickup', variant: 'info' },
  CANCELLED: { label: 'Cancelled', variant: 'secondary' },
  CANCEL_PENDING: { label: 'Cancelling', variant: 'warning' },
  CREATING: { label: 'Booking', variant: 'info' },
  UNKNOWN: { label: 'Checking', variant: 'warning' },
};

export function getShipmentDisplayStatus(
  state?: string | null,
  providerStatus?: string | null,
): { label: string; variant: ShipmentBadgeVariant } | null {
  if (!state && !providerStatus) return null;
  if (state === 'CANCELLED') return SHIPMENT_STATE_META.CANCELLED;
  switch (providerStatus) {
    case 'ready_to_pick':
      return { label: 'Ready for pickup', variant: 'info' };
    case 'picking':
    case 'money_collect_picking':
      return { label: 'Picking up', variant: 'info' };
    case 'picked':
      return { label: 'Picked up', variant: 'info' };
    case 'storing':
    case 'sorting':
    case 'transporting':
      return { label: 'In transit', variant: 'info' };
    case 'delivering':
    case 'money_collect_delivering':
      return { label: 'Delivering', variant: 'info' };
    case 'delivered':
      return { label: 'Delivered', variant: 'success' };
    case 'returned':
      return { label: 'Returned to shop', variant: 'warning' };
    case 'return':
    case 'returning':
    case 'return_transporting':
    case 'return_sorting':
    case 'waiting_to_return':
      return { label: 'Returning to shop', variant: 'warning' };
    case 'cancel':
      return { label: 'Cancelled', variant: 'secondary' };
    default:
      if (state) {
        return (
          SHIPMENT_STATE_META[state] ?? {
            label: state.toLowerCase(),
            variant: 'info',
          }
        );
      }
      return providerStatus
        ? { label: providerStatus.replaceAll('_', ' '), variant: 'info' }
        : null;
  }
}
