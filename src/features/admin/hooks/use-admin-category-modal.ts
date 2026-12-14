'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type {
  CategoryControllerCreateBodyRequiredMeasurementsItem,
  CategoryControllerFindAll200DataItem,
} from '@/shared/api/models';
import {
  useCategoryControllerCreate,
  useCategoryControllerUpdate,
} from '@/shared/api/query-generated/categories/categories';

import { toSlugPreview } from '../utils/admin-categories.util';

interface UseAdminCategoryModalOptions {
  open: boolean;
  category: CategoryControllerFindAll200DataItem | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function useAdminCategoryModal({
  open,
  category,
  onClose,
  onSaved,
}: UseAdminCategoryModalOptions) {
  const [name, setName] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [requiredMeasurements, setRequiredMeasurements] = useState<
    CategoryControllerCreateBodyRequiredMeasurementsItem[]
  >([]);
  const [error, setError] = useState('');
  const [syncKey, setSyncKey] = useState('');

  const nextSyncKey = open ? `${category?.id ?? 'new'}` : '';
  if (syncKey !== nextSyncKey) {
    setSyncKey(nextSyncKey);
    setName(category?.name ?? '');
    setIsActive(category?.isActive ?? true);
    setRequiredMeasurements(category?.requiredMeasurements ?? []);
    setError('');
  }

  const createMutation = useCategoryControllerCreate();
  const updateMutation = useCategoryControllerUpdate();
  const busy = createMutation.isPending || updateMutation.isPending;

  const computedSlug = toSlugPreview(name) || category?.slug || '';

  function toggleMeasurement(
    field: CategoryControllerCreateBodyRequiredMeasurementsItem,
  ) {
    setRequiredMeasurements((current) =>
      current.includes(field)
        ? current.filter((item) => item !== field)
        : [...current, field],
    );
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !busy) {
      onClose();
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Category name is required.');
      return;
    }
    if (!toSlugPreview(trimmedName)) {
      setError('Category name must produce a valid slug.');
      return;
    }
    setError('');

    const onError = (cause: unknown) => setError(getApiErrorMessage(cause));
    if (category) {
      updateMutation.mutate(
        {
          id: category.id,
          data: {
            name: trimmedName,
            isActive,
            requiredMeasurements,
          },
        },
        {
          onSuccess: () => {
            onSaved(`Updated category "${trimmedName}".`);
            onClose();
          },
          onError,
        },
      );
      return;
    }
    createMutation.mutate(
      {
        data: {
          name: trimmedName,
          isActive,
          requiredMeasurements,
        },
      },
      {
        onSuccess: () => {
          onSaved(`Created category "${trimmedName}".`);
          onClose();
        },
        onError,
      },
    );
  }

  return {
    name,
    setName,
    isActive,
    setIsActive,
    requiredMeasurements,
    error,
    busy,
    computedSlug,
    toggleMeasurement,
    handleOpenChange,
    handleSubmit,
  };
}
