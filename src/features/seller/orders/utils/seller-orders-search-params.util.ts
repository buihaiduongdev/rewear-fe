import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { parseAsOffset } from '@/shared/utils/search-params.util';

import {
  SELLER_ORDER_FILTERS,
  type SellerOrderFilter,
} from './seller-order-display';

export function createSellerOrdersSearchParams(
  initialFilter: SellerOrderFilter = 'all',
) {
  return {
    orderStatus:
      parseAsStringLiteral(SELLER_ORDER_FILTERS).withDefault(initialFilter),
    orderSearch: parseAsString.withDefault(''),
    orderOffset: parseAsOffset,
  };
}
