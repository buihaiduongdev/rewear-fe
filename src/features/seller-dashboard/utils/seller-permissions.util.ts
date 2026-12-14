import type { ShopRoleControllerCreateBodyPermissionsItem } from '@/shared/api/models';

export const PERMISSION_LABELS: Record<string, string> = {
  'shop.update': 'Edit shop profile',
  'product.view': 'View listings',
  'product.create': 'Create listings',
  'product.update': 'Edit & manage listings',
  'order.view': 'View orders',
  'order.update': 'Confirm & process orders',
  'pickup.view': 'View pickup address',
  'pickup.update': 'Edit pickup address',
  'chat.manage': 'Manage buyer messages',
};

export const FALLBACK_PERMISSIONS: ShopRoleControllerCreateBodyPermissionsItem[] =
  [
    'shop.update',
    'product.view',
    'product.create',
    'product.update',
    'order.view',
    'order.update',
    'pickup.view',
    'pickup.update',
    'chat.manage',
  ];

export function toggleStringId(list: string[], id: string): string[] {
  return list.includes(id)
    ? list.filter((item) => item !== id)
    : [...list, id];
}
