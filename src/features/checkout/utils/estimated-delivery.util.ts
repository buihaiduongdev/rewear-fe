const vietnamTimeZone = 'Asia/Ho_Chi_Minh';
const deliveryDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: vietnamTimeZone,
  day: 'numeric',
  month: 'short',
});
const deliveryCalendarDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: vietnamTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatEstimatedDelivery(estimatedDeliveryAt?: string | null) {
  if (!estimatedDeliveryAt) return null;
  const date = new Date(estimatedDeliveryAt);
  if (!Number.isFinite(date.getTime())) return null;
  if (
    date.getTime() < Date.now() &&
    deliveryCalendarDate.format(date) !==
      deliveryCalendarDate.format(new Date())
  )
    return null;
  return deliveryDay.format(date);
}
