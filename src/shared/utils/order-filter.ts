export type OrderSort =
  | 'newest'
  | 'updated'
  | 'oldest'
  | 'total_desc'
  | 'total_asc';
export type OrderPaymentFilter = 'all' | 'COD' | 'PAYOS' | 'WALLET';

interface FilterableOrder {
  id: string;
  orderCode?: string | null;
  trackingCode?: string | null;
  shopName?: string | null;
  paymentMethod: string;
  total: number;
  updatedAt?: string | null;
  address?: Record<string, unknown>;
  items: Record<string, unknown>[];
}

export function filterAndSortOrders<T extends FilterableOrder>(
  orders: readonly T[],
  {
    search,
    paymentFilter,
    sortBy,
  }: {
    search: string;
    paymentFilter: OrderPaymentFilter;
    sortBy: OrderSort;
  },
): T[] {
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = orders.filter((order) => {
    if (paymentFilter !== 'all' && order.paymentMethod !== paymentFilter)
      return false;
    if (!normalizedSearch) return true;
    const code = order.orderCode ?? '';
    const trackingCode = order.trackingCode ?? '';
    const shopName = order.shopName ?? '';
    const recipient =
      typeof order.address?.recipientName === 'string'
        ? order.address.recipientName
        : '';
    const phone =
      typeof order.address?.phone === 'string' ? order.address.phone : '';
    const itemTitles = order.items
      .map((item) => (typeof item.title === 'string' ? item.title : ''))
      .join(' ');
    return (
      order.id.toLowerCase().includes(normalizedSearch) ||
      code.toLowerCase().includes(normalizedSearch) ||
      trackingCode.toLowerCase().includes(normalizedSearch) ||
      shopName.toLowerCase().includes(normalizedSearch) ||
      recipient.toLowerCase().includes(normalizedSearch) ||
      phone.toLowerCase().includes(normalizedSearch) ||
      itemTitles.toLowerCase().includes(normalizedSearch)
    );
  });

  if (sortBy === 'newest') return [...filtered];
  if (sortBy === 'updated') {
    return [...filtered].sort((a, b) => {
      const timeA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
      const timeB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
      return timeB - timeA;
    });
  }
  if (sortBy === 'oldest') return [...filtered].reverse();
  return [...filtered].sort((a, b) =>
    sortBy === 'total_desc' ? b.total - a.total : a.total - b.total,
  );
}
