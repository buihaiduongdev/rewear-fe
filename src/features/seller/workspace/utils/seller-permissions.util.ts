import type { SellerNavKey } from '../types';

export const SELLER_TAB_PERMISSIONS: Partial<Record<SellerNavKey, string[]>> = {
  analytics: ['order.view'],
  products: ['product.view'],
  orders: ['order.view'],
  returns: ['shop.owner'],
  funds: ['shop.owner'],
  messages: ['chat.manage'],
  settings: ['shop.update', 'shop.owner'],
};

export const SELLER_PERMISSION_LABELS: Record<string, string> = {
  'order.view': 'View orders',
  'order.update': 'Confirm & process orders',
  'product.view': 'View listings',
  'product.create': 'Create listings',
  'product.update': 'Edit & manage listings',
  'pickup.view': 'View pickup address',
  'pickup.update': 'Edit pickup address',
  'chat.manage': 'Manage buyer messages',
  'rating.reply': 'Reply to reviews',
  'shop.update': 'Edit shop profile',
  'shop.owner': 'Shop owner',
};

export function hasSellerTabAccess(
  tab: SellerNavKey,
  permissions: readonly string[],
  isOwner: boolean,
): boolean {
  if (isOwner) return true;
  const required = SELLER_TAB_PERMISSIONS[tab];
  if (!required || required.length === 0) return true;
  return required.some((perm) => permissions.includes(perm));
}

export function getSellerTabPermissionLabel(tab: SellerNavKey): string | undefined {
  const required = SELLER_TAB_PERMISSIONS[tab];
  if (!required || required.length === 0) return undefined;
  return required
    .map((perm) => SELLER_PERMISSION_LABELS[perm] ?? perm)
    .join(' / ');
}
