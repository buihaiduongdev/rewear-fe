'use client';

import { useEffect } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type {
  CategoryControllerCreateBodyRequiredMeasurementsItem,
  CategoryControllerFindAll200DataItem,
} from '@/shared/api/models';
import {
  useCategoryControllerCreate,
  useCategoryControllerUpdate,
} from '@/shared/api/query-generated/categories/categories';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { toSlugPreview } from '../utils/admin-categories.util';

const adminCategorySchema = z.object({
  name: z
    .string()
    .max(100, 'Category name must be 100 characters or less.')
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, {
      message: 'Category name is required.',
    })
    .refine((v) => Boolean(toSlugPreview(v)), {
      message: 'Category name must produce a valid slug.',
    }),
  isActive: z.boolean(),
  requiredMeasurements: z.array(
    z.custom<CategoryControllerCreateBodyRequiredMeasurementsItem>(),
  ),
});

type AdminCategoryFormValues = z.input<typeof adminCategorySchema>;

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
  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<
    AdminCategoryFormValues,
    unknown,
    z.output<typeof adminCategorySchema>
  >({
    resolver: zodResolver(adminCategorySchema),
    defaultValues: {
      name: category?.name ?? '',
      isActive: category?.isActive ?? true,
      requiredMeasurements: category?.requiredMeasurements ?? [],
    },
  });

  const createMutation = useCategoryControllerCreate();
  const updateMutation = useCategoryControllerUpdate();
  const busy = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    createMutation.reset?.();
    updateMutation.reset?.();
    reset({
      name: category?.name ?? '',
      isActive: category?.isActive ?? true,
      requiredMeasurements: category?.requiredMeasurements ?? [],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category]);

  const nameValue = useWatch({ control, name: 'name' }) ?? '';
  const requiredMeasurements =
    useWatch({ control, name: 'requiredMeasurements' }) ?? [];
  const computedSlug = toSlugPreview(nameValue) || category?.slug || '';

  function toggleMeasurement(
    field: CategoryControllerCreateBodyRequiredMeasurementsItem,
  ) {
    const next = requiredMeasurements.includes(field)
      ? requiredMeasurements.filter((item) => item !== field)
      : [...requiredMeasurements, field];
    setValue('requiredMeasurements', next);
  }

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen && !busy) {
      onClose();
    }
  }

  const onSubmit = handleSubmit((values) => {
    if (category) {
      updateMutation.mutate(
        {
          id: category.id,
          data: {
            name: values.name,
            isActive: values.isActive,
            requiredMeasurements: values.requiredMeasurements,
          },
        },
        {
          onSuccess: () => {
            onSaved(`Updated category "${values.name}".`);
            onClose();
          },
        },
      );
      return;
    }
    createMutation.mutate(
      {
        data: {
          name: values.name,
          isActive: values.isActive,
          requiredMeasurements: values.requiredMeasurements,
        },
      },
      {
        onSuccess: () => {
          onSaved(`Created category "${values.name}".`);
          onClose();
        },
      },
    );
  });

  const mutationError = createMutation.error ?? updateMutation.error;
  const error =
    errors.name?.message ??
    (mutationError ? getApiErrorMessage(mutationError) : '');

  return {
    register,
    requiredMeasurements,
    error,
    busy,
    computedSlug,
    toggleMeasurement,
    handleOpenChange,
    handleSubmit: onSubmit,
  };
}
