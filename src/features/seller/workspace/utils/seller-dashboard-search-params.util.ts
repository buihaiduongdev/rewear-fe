import { parseAsPage } from '@/shared/utils/search-params.util';
import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { SELLER_ORDER_FILTERS } from '../../orders/utils/seller-order-display';
import {
  SELLER_PRODUCT_STATUS_FILTERS,
  VALID_SELLER_TABS,
} from './seller-tab.util';

export const sellerDashboardSearchParams = {
  tab: parseAsStringLiteral(VALID_SELLER_TABS).withDefault('overview'),
  productsPage: parseAsPage,
  orderStatus: parseAsStringLiteral(SELLER_ORDER_FILTERS).withDefault('all'),
  orderId: parseAsString.withDefault(''),
  productSearch: parseAsString.withDefault(''),
  productStatus: parseAsStringLiteral(
    SELLER_PRODUCT_STATUS_FILTERS,
  ).withDefault('All'),
};
