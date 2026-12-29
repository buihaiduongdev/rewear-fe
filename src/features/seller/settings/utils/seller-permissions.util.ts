import type { ShopRoleControllerCreateBodyPermissionsItem } from '@/shared/api/models';

import { SELLER_PERMISSION_LABELS } from '../../workspace/utils/seller-permissions.util';

export const PERMISSION_LABELS: Record<string, string> =
  SELLER_PERMISSION_LABELS;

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
    'rating.reply',
  ];

const PERMISSION_GROUPS: { label: string; keys: string[] }[] = [
  {
    label: 'Listings',
    keys: ['product.view', 'product.create', 'product.update'],
  },
  {
    label: 'Orders',
    keys: ['order.view', 'order.update'],
  },
  {
    label: 'Shop & pickup',
    keys: ['shop.update', 'pickup.view', 'pickup.update'],
  },
  {
    label: 'Messages & reviews',
    keys: ['chat.manage', 'rating.reply'],
  },
];

export function groupPermissions(
  permissions: string[],
): { label: string; keys: string[] }[] {
  const known = new Set(PERMISSION_GROUPS.flatMap((g) => g.keys));
  const groups = PERMISSION_GROUPS.map((group) => ({
    label: group.label,
    keys: group.keys.filter((key) => permissions.includes(key)),
  })).filter((group) => group.keys.length > 0);
  const other = permissions.filter((key) => !known.has(key));
  if (other.length > 0) groups.push({ label: 'Other', keys: other });
  return groups;
}

export function toggleStringId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}
