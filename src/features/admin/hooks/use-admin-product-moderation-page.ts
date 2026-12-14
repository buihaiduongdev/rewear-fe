'use client';

import { useState } from 'react';

import type { ModerationControllerFindAll200DataDataItem } from '@/shared/api/models';
import { useDebounce } from '@/shared/hooks';
import { useQueryClient } from '@tanstack/react-query';

import {
  adminModerationQueueKey,
  useAdminModerationQueue,
} from './use-admin-moderation';

export type ModerationStatusTab =
  | 'PENDING_REVIEW'
  | 'ACTIVE'
  | 'DRAFT'
  | 'INACTIVE'
  | 'SUSPENDED';

const PAGE_LIMIT = 10;

export function useAdminProductModerationPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] =
    useState<ModerationStatusTab>('PENDING_REVIEW');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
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
    setStatusTab(nextTab);
    setPage(1);
    setFeedback('');
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
    setPage(1);
  }

  function handleModerated(message: string) {
    setFeedback(message);
    void queryClient.invalidateQueries({
      queryKey: adminModerationQueueKey,
    });
  }

  function handlePreviousPage() {
    setPage((current) => Math.max(1, current - 1));
  }

  function handleNextPage() {
    setPage((current) => Math.min(totalPages, current + 1));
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
