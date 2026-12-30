'use client';

import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { type Resolver, useForm } from 'react-hook-form';

import {
  buildListingSubmitSchema,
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
  const [photoSubmittedForId, setPhotoSubmittedForId] = useState<string | null>(
    null,
  );
  const validationModeRef = useRef<'draft' | 'submit'>('draft');

  const current = editor.product.data?.data;
  const activeCategories =
    editor.categories.data?.data.filter((c) => c.isActive) ?? [];

  const resolver: Resolver<ListingFormValues> = (values, context, options) => {
    if (validationModeRef.current === 'submit') {
      const category = activeCategories.find((c) => c.id === values.categoryId);
      const schema = buildListingSubmitSchema(
        category?.requiredMeasurements ?? [],
        category?.name,
      );
      return zodResolver(schema)(values, context, options);
    }
    return zodResolver(listingEditorSchema)(values, context, options);
  };

  const {
    register,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver,
    defaultValues: toListingFormValues(current),
    mode: 'onTouched',
  });

  useEffect(() => {
    if (current) {
      validationModeRef.current = 'draft';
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
  const mediaItems = editor.media.data?.data ?? [];

  const photosValid =
    mediaItems.length >= 3 &&
    mediaItems.some((item) => item.role === 'COVER') &&
    mediaItems.some((item) => item.angle === 'FRONT') &&
    mediaItems.some((item) => item.angle === 'BACK');
  const photoError =
    photoSubmittedForId === editor.productId && !photosValid
      ? 'Upload at least 3 photos with a cover image and both FRONT and BACK angles.'
      : '';

  const handleSuggestDescription = async () => {
    const generated = await editor.suggestDescription(getValues(), aiNotes);
    if (generated) {
      setValue('description', generated, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const handleSaveDraft = (event?: React.BaseSyntheticEvent) => {
    validationModeRef.current = 'draft';
    setPhotoSubmittedForId(null);
    return handleSubmit((values) => {
      void editor.save(toListingBody(values), false);
    })(event);
  };

  const handleSubmitForReview = () => {
    validationModeRef.current = 'submit';
    setPhotoSubmittedForId(editor.productId);
    return handleSubmit((values) => {
      if (!photosValid) return;
      void editor.save(toListingBody(values), true);
    })();
  };

  const applyPackagePreset = (preset: {
    weightGrams: string;
    lengthCm: string;
    widthCm: string;
    heightCm: string;
  }) => {
    setValue('weightGrams', preset.weightGrams, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('lengthCm', preset.lengthCm, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('widthCm', preset.widthCm, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue('heightCm', preset.heightCm, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return {
    ...editor,
    errors,
    photoError,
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
