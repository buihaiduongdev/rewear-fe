import { filterAndSortOrders } from '@/shared/utils/order-filter';
import { describe, expect, it } from 'vitest';

const ORDERS = [
  {
    id: 'ord-1',
    orderCode: 'RW-AAA1111111',
    trackingCode: 'LYBBUL',
    shopName: 'Second Story',
    paymentMethod: 'COD',
    total: 250000,
    address: { recipientName: 'Minh Anh', phone: '0901234567' },
    items: [{ title: 'Cream open-knit poncho' }],
  },
  {
    id: 'ord-2',
    orderCode: 'RW-BBB2222222',
    trackingCode: null,
    shopName: 'The Vintage Edit',
    paymentMethod: 'PAYOS',
    total: 520000,
    address: { recipientName: 'Mai Le', phone: '0987654321' },
    items: [{ title: 'Black biker jacket' }],
  },
  {
    id: 'ord-3',
    orderCode: 'RW-CCC3333333',
    trackingCode: 'GHN999',
    shopName: 'Little Wardrobe',
    paymentMethod: 'WALLET',
    total: 180000,
    address: { recipientName: 'An Vo', phone: '0911223344' },
    items: [{ title: 'Classic denim jeans' }],
  },
];

describe('filterAndSortOrders', () => {
  it('matches across orderCode, trackingCode, shopName, recipientName, phone, and item title', () => {
    expect(
      filterAndSortOrders(ORDERS, {
        search: 'lybbul',
        paymentFilter: 'all',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-1']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: 'vintage',
        paymentFilter: 'all',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-2']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: '0911223344',
        paymentFilter: 'all',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-3']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: 'poncho',
        paymentFilter: 'all',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-1']);
  });

  it('filters by payment method', () => {
    expect(
      filterAndSortOrders(ORDERS, {
        search: '',
        paymentFilter: 'PAYOS',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-2']);
  });

  it('sorts by newest, oldest, total_desc, and total_asc', () => {
    expect(
      filterAndSortOrders(ORDERS, {
        search: '',
        paymentFilter: 'all',
        sortBy: 'newest',
      }).map((o) => o.id),
    ).toEqual(['ord-1', 'ord-2', 'ord-3']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: '',
        paymentFilter: 'all',
        sortBy: 'oldest',
      }).map((o) => o.id),
    ).toEqual(['ord-3', 'ord-2', 'ord-1']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: '',
        paymentFilter: 'all',
        sortBy: 'total_desc',
      }).map((o) => o.id),
    ).toEqual(['ord-2', 'ord-1', 'ord-3']);

    expect(
      filterAndSortOrders(ORDERS, {
        search: '',
        paymentFilter: 'all',
        sortBy: 'total_asc',
      }).map((o) => o.id),
    ).toEqual(['ord-3', 'ord-1', 'ord-2']);
  });
});
