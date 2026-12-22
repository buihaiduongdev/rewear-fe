import type { OrderControllerBuyerDetail200Data } from '@/shared/api/models';

const CANCEL_ACTIONS = [
  'BUYER_CANCELLED',
  'CANCEL_APPROVED',
  'REJECTED',
  'EXPIRED',
  'RETURNING',
] as const;

export function findCancelEvent(order: OrderControllerBuyerDetail200Data) {
  return order.events?.find((event) =>
    CANCEL_ACTIONS.includes(event.action as (typeof CANCEL_ACTIONS)[number]),
  );
}

export function OrderTimeline({
  order,
}: {
  order: OrderControllerBuyerDetail200Data;
}) {
  const eventTime = (action: string) =>
    order.events?.find((event) => event.action === action)?.createdAt;
  const placedStep = {
    label: order.paymentMethod === 'COD' ? 'Placed' : 'Paid',
    date: eventTime(order.paymentMethod === 'COD' ? 'PLACED' : 'PAID'),
    cancelled: false,
  };
  const confirmedDate = eventTime('ACCEPTED');
  const cancelEvent =
    order.status === 'cancelled' ? findCancelEvent(order) : undefined;

  const isDisputeOrReturn =
    order.status === 'dispute' || order.status === 'returns';

  const milestones =
    order.status === 'cancelled'
      ? [
          { ...placedStep, warning: false },
          ...(confirmedDate
            ? [
                {
                  label: 'Confirmed',
                  date: confirmedDate,
                  cancelled: false,
                  warning: false,
                },
              ]
            : []),
          {
            label: 'Cancelled',
            date: cancelEvent?.createdAt,
            cancelled: true,
            warning: false,
          },
        ]
      : [
          { ...placedStep, warning: false },
          {
            label: 'Confirmed',
            date: confirmedDate,
            cancelled: false,
            warning: false,
          },
          {
            label: 'Shipping',
            date: eventTime('SHIPPING'),
            cancelled: false,
            warning: false,
          },
          {
            label: 'Delivered',
            date: eventTime('DELIVERED') ?? order.deliveryObservedAt,
            cancelled: false,
            warning: false,
          },
          ...(isDisputeOrReturn
            ? [
                {
                  label:
                    order.status === 'returns'
                      ? 'Return in progress'
                      : 'In dispute',
                  date: order.updatedAt ?? undefined,
                  cancelled: false,
                  warning: true,
                },
              ]
            : []),
        ];
  const current = milestones.reduce(
    (last, step, index) => (step.date ? index : last),
    -1,
  );
  return (
    <ol
      aria-label="Order progress"
      style={{
        gridTemplateColumns: `repeat(${milestones.length}, minmax(0, 1fr))`,
      }}
      className="hidden gap-2 py-2 md:grid"
    >
      {milestones.map((step, index) => (
        <li
          key={step.label}
          className="relative flex min-w-0 flex-col items-center gap-2 text-center"
        >
          {index < milestones.length - 1 && (
            <span
              aria-hidden="true"
              className={`absolute top-[7px] left-1/2 h-0.5 w-[calc(100%+0.5rem)] ${index < current ? 'bg-rewear-text' : 'bg-rewear-border'}`}
            />
          )}
          <span
            aria-hidden="true"
            className={`relative h-4 w-4 rounded-full border-2 ${
              step.cancelled
                ? 'border-red-700 bg-red-600'
                : step.warning
                  ? 'border-amber-700 bg-amber-500'
                  : index === current
                    ? 'border-rewear-text bg-rewear-accent'
                    : step.date
                      ? 'border-rewear-text bg-rewear-text'
                      : 'border-rewear-text bg-rewear-surface'
            }`}
          />
          <span
            className={`text-xs font-semibold sm:text-sm ${
              step.cancelled
                ? 'text-red-700'
                : step.warning
                  ? 'text-amber-800'
                  : ''
            }`}
          >
            {step.label}
          </span>
          <span className="text-rewear-muted text-xs">
            {step.date
              ? new Intl.DateTimeFormat('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'Asia/Ho_Chi_Minh',
                }).format(new Date(step.date))
              : '—'}
          </span>
        </li>
      ))}
    </ol>
  );
}
