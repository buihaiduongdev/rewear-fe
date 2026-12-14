import type { NotificationControllerFindAll200DataDataItem as NotificationItem } from '@/shared/api/models';

const NOTIFICATION_ROUTES: Array<[string, (id: string) => string]> = [
  ['ORDER', (id) => `/orders/${id}`],
  ['CHAT', () => '/messages'],
  ['CONVERSATION', () => '/messages'],
  ['PAYOUT', () => '/selling?tab=funds'],
  ['PRODUCT', (id) => `/products/${id}`],
];

export function resolveNotificationHref(item: NotificationItem): string | null {
  const entityType = item.entityType.toUpperCase();
  const match = NOTIFICATION_ROUTES.find(([key]) => entityType.includes(key));
  return match ? match[1](item.entityId) : null;
}
