import { parseAsString, parseAsStringLiteral } from 'nuqs';

import { parseAsPage } from '@/shared/utils/search-params.util';

export const DIRECTORY_TABS = ['users', 'shops', 'kyc'] as const;

export type DirectoryTab = (typeof DIRECTORY_TABS)[number];

export const adminUsersSearchParams = {
  tab: parseAsStringLiteral(DIRECTORY_TABS).withDefault('users'),
  search: parseAsString.withDefault(''),
  userPage: parseAsPage,
  kycPage: parseAsPage,
};
