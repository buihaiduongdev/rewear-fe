'use client';

import { useEffect, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  listingEditorSchema,
  type ListingFormValues,
  toListingBody,
  toListingFormValues,
} from '../utils/listing-form';
import { useSellerListingEditor } from './use-seller-listing-editor';

const LOCKED_STATUSES = new Set([
  'HELD',
  'SOLD',
  'SUSPENDED',
  'PENDING_REVIEW',
]);

export function useSellerListingEditorView(shopId: string) {
  const editor = useSellerListingEditor(shopId);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [aiNotes, setAiNotes] = useState('');

  const current = editor.product.data?.data;

  const {
    register,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingEditorSchema),
    defaultValues: toListingFormValues(current),
  });

  useEffect(() => {
    if (current) {
      reset(toListingFormValues(current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor.productId, current]);

  const currentStatus = current?.status;
  const isPublished =
    currentStatus === 'ACTIVE' || currentStatus === 'INACTIVE';
  const isPendingReview = currentStatus === 'PENDING_REVIEW';
  const canSubmit = currentStatus === 'DRAFT';
  const isLocked = Boolean(currentStatus && LOCKED_STATUSES.has(currentStatus));
  const activeCategories =
    editor.categories.data?.data.filter((c) => c.isActive) ?? [];
  const mediaItems = editor.media.data?.data ?? [];

  const handleSuggestDescription = async () => {
    const generated = await editor.suggestDescription(getValues(), aiNotes);
    if (generated) {
      setValue('description', generated, { shouldDirty: true });
    }
  };

  const handleSaveDraft = handleSubmit((values) => {
    void editor.save(toListingBody(values), false);
  });

  const handleSubmitForReview = handleSubmit((values) => {
    void editor.save(toListingBody(values), true);
  });

  const applyPackagePreset = (preset: {
    weightGrams: string;
    lengthCm: string;
    widthCm: string;
    heightCm: string;
  }) => {
    setValue('weightGrams', preset.weightGrams, { shouldDirty: true });
    setValue('lengthCm', preset.lengthCm, { shouldDirty: true });
    setValue('widthCm', preset.widthCm, { shouldDirty: true });
    setValue('heightCm', preset.heightCm, { shouldDirty: true });
  };

  const validationError =
    errors.categoryId?.message ?? errors.weightGrams?.message ?? '';

  return {
    ...editor,
    error: editor.error || validationError,
    register,
    applyPackagePreset,
    current,
    currentStatus,
    isPublished,
    isPendingReview,
    canSubmit,
    isLocked,
    activeCategories,
    mediaItems,
    moderationReason: editor.moderation.data?.data.reason,
    checklistOpen,
    setChecklistOpen,
    aiNotes,
    setAiNotes,
    handleSuggestDescription,
    handleSaveDraft,
    handleSubmitForReview,
  };
}
