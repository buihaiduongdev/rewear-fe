'use client';

import { useState } from 'react';

import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from 'nuqs';

import type { ModerationControllerFindAll200DataDataItem } from '@/shared/api/models';
import { useDebounce } from '@/shared/hooks';
import { useQueryClient } from '@tanstack/react-query';

import {
  adminModerationQueueKey,
  useAdminModerationQueue,
} from './use-admin-moderation';

const MODERATION_STATUS_TABS = [
  'PENDING_REVIEW',
  'ACTIVE',
  'DRAFT',
  'INACTIVE',
  'SUSPENDED',
] as const;

export type ModerationStatusTab = (typeof MODERATION_STATUS_TABS)[number];

const PAGE_LIMIT = 10;

export function useAdminProductModerationPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = useQueryState(
    'status',
    parseAsStringLiteral(MODERATION_STATUS_TABS).withDefault('PENDING_REVIEW'),
  );
  const [searchInput, setSearchInput] = useQueryState(
    'search',
    parseAsString.withDefault(''),
  );
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
  const [selectedListing, setSelectedListing] =
    useState<ModerationControllerFindAll200DataDataItem | null>(null);
  const [feedback, setFeedback] = useState('');

  const debouncedSearch = useDebounce(searchInput.trim(), 300);

  const queueQuery = useAdminModerationQueue({
    page,
    limit: PAGE_LIMIT,
    'filter.status': [statusTab],
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const items = queueQuery.data?.data.data ?? [];
  const meta = queueQuery.data?.data.meta;
  const totalPages = meta?.totalPages ?? 1;

  function handleTabChange(nextTab: ModerationStatusTab) {
    void setStatusTab(nextTab);
    void setPage(1);
    setFeedback('');
  }

  function handleSearchChange(value: string) {
    void setSearchInput(value || null);
    void setPage(1);
  }

  function handleModerated(message: string) {
    setFeedback(message);
    void queryClient.invalidateQueries({
      queryKey: adminModerationQueueKey,
    });
  }

  function handlePreviousPage() {
    void setPage((current) => Math.max(1, current - 1));
  }

  function handleNextPage() {
    void setPage((current) => Math.min(totalPages, current + 1));
  }

  return {
    statusTab,
    searchInput,
    page,
    selectedListing,
    feedback,
    queueQuery,
    items,
    meta,
    totalPages,
    setSelectedListing,
    handleTabChange,
    handleSearchChange,
    handleModerated,
    handlePreviousPage,
    handleNextPage,
  };
}
