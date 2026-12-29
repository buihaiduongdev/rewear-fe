import type { NotificationControllerFindAll200DataDataItem as NotificationItem } from '@/shared/api/models';

const NOTIFICATION_ROUTES: Array<[string, (id: string) => string]> = [
  ['SHOP_INVITATION', () => '/account'],
  ['SELLER_DISPUTE', () => '/selling?tab=returns'],
  ['SELLER_ORDER', () => '/selling?tab=orders'],
  ['DISPUTE_CASE', (id) => `/admin/disputes/${id}`],
  ['ORDER', (id) => `/orders/${id}`],
  ['CHAT', () => '/messages'],
  ['CONVERSATION', () => '/messages'],
  ['PAYOUT', () => '/selling?tab=funds'],
  ['PRODUCT', (id) => `/products/${id}`],
];

export function resolveNotificationHref(item: NotificationItem): string | null {
  const entityType = item.entityType.toUpperCase();
  if (entityType === 'ORDER' && item.body.startsWith('An order dispute')) {
    return '/selling?tab=returns';
  }
  const match = NOTIFICATION_ROUTES.find(([key]) => entityType.includes(key));
  return match ? match[1](item.entityId) : null;
}
