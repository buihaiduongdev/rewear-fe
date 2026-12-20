import type { SellerNavKey } from '../types';

export const VALID_SELLER_TABS = [
  'overview',
  'analytics',
  'products',
  'orders',
  'returns',
  'funds',
  'reviews',
  'settings',
  'messages',
] as const satisfies readonly SellerNavKey[];

export const SELLER_PRODUCT_STATUS_FILTERS = [
  'All',
  'Active',
  'Held',
  'In review',
  'Draft',
  'Suspended',
  'Sold',
  'Inactive',
] as const;
