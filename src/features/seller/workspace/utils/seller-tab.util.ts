import type { SellerNavKey } from '../types';

const VALID_SELLER_TABS: readonly SellerNavKey[] = [
  'overview',
  'products',
  'orders',
  'returns',
  'funds',
  'reviews',
  'settings',
  'messages',
];

export function resolveSellerTab(
  rawTab: string | null | undefined,
): SellerNavKey {
  if (rawTab && VALID_SELLER_TABS.includes(rawTab as SellerNavKey)) {
    return rawTab as SellerNavKey;
  }
  return 'overview';
}
