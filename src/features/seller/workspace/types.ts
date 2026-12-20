export interface SellerProductItem {
  id: string;
  title: string;
  size: string;
  condition: string;
  price: string;
  status:
    | 'Active'
    | 'Held'
    | 'In review'
    | 'Draft'
    | 'Suspended'
    | 'Sold'
    | 'Inactive';
  isLocked?: boolean;
  image: string | null;
}

export type SellerNavKey =
  | 'overview'
  | 'analytics'
  | 'products'
  | 'orders'
  | 'returns'
  | 'funds'
  | 'reviews'
  | 'settings'
  | 'messages';
