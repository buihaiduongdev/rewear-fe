import { parseAsPage } from '@/shared/utils/search-params.util';
import { parseAsString, parseAsStringLiteral } from 'nuqs';

const MODERATION_STATUS_TABS = [
  'PENDING_REVIEW',
  'ACTIVE',
  'INACTIVE',
  'SUSPENDED',
] as const;

export type ModerationStatusTab = (typeof MODERATION_STATUS_TABS)[number];

export const adminModerationSearchParams = {
  status: parseAsStringLiteral(MODERATION_STATUS_TABS).withDefault(
    'PENDING_REVIEW',
  ),
  search: parseAsString.withDefault(''),
  page: parseAsPage,
};
