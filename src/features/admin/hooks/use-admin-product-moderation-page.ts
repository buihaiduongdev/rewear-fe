'use client';

import { useState } from 'react';

import { useQueryStates } from 'nuqs';

import type { ModerationControllerFindAll200DataDataItem } from '@/shared/api/models';
import { useDebounce } from '@/shared/hooks';
import { searchUrlUpdateOptions } from '@/shared/utils/search-params.util';
import { useQueryClient } from '@tanstack/react-query';

import {
  adminModerationSearchParams,
  type ModerationStatusTab,
} from '../utils/admin-moderation-search-params.util';
import {
  adminModerationQueueKey,
  useAdminModerationQueue,
} from './use-admin-moderation';

export type { ModerationStatusTab };

const PAGE_LIMIT = 10;

export function useAdminProductModerationPage() {
  const queryClient = useQueryClient();
  const [{ status: statusTab, search: searchInput, page }, setQueryState] =
    useQueryStates(adminModerationSearchParams);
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
    void setQueryState({ status: nextTab, page: 1 });
    setFeedback('');
  }

  function handleSearchChange(value: string) {
    void setQueryState(
      { search: value || null, page: 1 },
      searchUrlUpdateOptions(value),
    );
  }

  function handleModerated(message: string) {
    setFeedback(message);
    void queryClient.invalidateQueries({
      queryKey: adminModerationQueueKey,
    });
  }

  function handlePreviousPage() {
    void setQueryState((current) => ({ page: Math.max(1, current.page - 1) }));
  }

  function handleNextPage() {
    void setQueryState((current) => ({
      page: Math.min(totalPages, current.page + 1),
    }));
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
