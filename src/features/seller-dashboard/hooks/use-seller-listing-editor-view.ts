'use client';

import { useRef, useState } from 'react';

import { useSellerListingEditor } from './use-seller-listing-editor';

const LOCKED_STATUSES = new Set([
  'HELD',
  'SOLD',
  'SUSPENDED',
  'PENDING_REVIEW',
]);

export function useSellerListingEditorView(shopId: string) {
  const editor = useSellerListingEditor(shopId);
  const formRef = useRef<HTMLFormElement>(null);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [aiNotes, setAiNotes] = useState('');
  const [draftDescription, setDraftDescription] = useState<string | null>(null);
  const [syncedProductKey, setSyncedProductKey] = useState('');

  const current = editor.product.data?.data;
  const currentSyncKey = `${editor.productId}:${current?.updatedAt ?? ''}`;
  if (syncedProductKey !== currentSyncKey) {
    setSyncedProductKey(currentSyncKey);
    setDraftDescription(null);
  }

  const currentStatus = current?.status;
  const isPublished =
    currentStatus === 'ACTIVE' || currentStatus === 'INACTIVE';
  const isPendingReview = currentStatus === 'PENDING_REVIEW';
  const canSubmit = currentStatus === 'DRAFT';
  const isLocked = Boolean(currentStatus && LOCKED_STATUSES.has(currentStatus));
  const descriptionValue = draftDescription ?? current?.description ?? '';
  const activeCategories =
    editor.categories.data?.data.filter((c) => c.isActive) ?? [];
  const mediaItems = editor.media.data?.data ?? [];
  const defaultTitle = current?.title ?? '';
  const defaultCategoryId = current?.categoryId ?? '';
  const defaultCondition = current?.condition ?? '';
  const defaultPrice = current?.price ?? '';

  const handleSuggestDescription = async () => {
    if (!formRef.current) return;
    const generated = await editor.suggestDescription(formRef.current, aiNotes);
    if (generated) {
      setDraftDescription(generated);
    }
  };

  return {
    ...editor,
    formRef,
    current,
    currentSyncKey,
    currentStatus,
    isPublished,
    isPendingReview,
    canSubmit,
    isLocked,
    activeCategories,
    mediaItems,
    defaultTitle,
    defaultCategoryId,
    defaultCondition,
    defaultPrice,
    moderationReason: editor.moderation.data?.data.reason,
    descriptionValue,
    setDraftDescription,
    checklistOpen,
    setChecklistOpen,
    aiNotes,
    setAiNotes,
    handleSuggestDescription,
  };
}
