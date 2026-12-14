'use client';

import { useMemo, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { CategoryControllerFindAll200DataItem } from '@/shared/api/models';
import {
  getCategoryControllerFindAllQueryKey,
  useCategoryControllerFindAll,
  useCategoryControllerUpdate,
} from '@/shared/api/query-generated/categories/categories';
import { useQueryClient } from '@tanstack/react-query';

import {
  filterCategories,
  type ActiveFilter,
} from '../utils/admin-categories.util';

export function useAdminCategories() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActiveFilter>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<CategoryControllerFindAll200DataItem | null>(null);
  const [feedback, setFeedback] = useState('');
  const [toggleError, setToggleError] = useState('');

  const categoriesQuery = useCategoryControllerFindAll({
    query: {
      meta: { skipErrorToast: true },
    },
  });

  const updateMutation = useCategoryControllerUpdate();

  const categories = useMemo(
    () => categoriesQuery.data?.data ?? [],
    [categoriesQuery.data?.data],
  );

  const filteredCategories = useMemo(
    () => filterCategories(categories, search, statusFilter),
    [categories, search, statusFilter],
  );

  function refreshCategories(message: string) {
    setFeedback(message);
    setToggleError('');
    void queryClient.invalidateQueries({
      queryKey: getCategoryControllerFindAllQueryKey(),
    });
  }

  function handleOpenCreate() {
    setEditingCategory(null);
    setModalOpen(true);
  }

  function handleOpenEdit(category: CategoryControllerFindAll200DataItem) {
    setEditingCategory(category);
    setModalOpen(true);
  }

  function handleCloseModal() {
    setModalOpen(false);
  }

  function handleToggleActive(
    category: CategoryControllerFindAll200DataItem,
  ) {
    setToggleError('');
    setFeedback('');
    updateMutation.mutate(
      {
        id: category.id,
        data: { isActive: !category.isActive },
      },
      {
        onSuccess: () => {
          refreshCategories(
            `${category.name} is now ${!category.isActive ? 'active' : 'inactive'}.`,
          );
        },
        onError: (cause) => setToggleError(getApiErrorMessage(cause)),
      },
    );
  }

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    modalOpen,
    editingCategory,
    feedback,
    toggleError,
    categoriesQuery,
    updateMutation,
    categories,
    filteredCategories,
    refreshCategories,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleToggleActive,
  };
}
