'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  ratingsControllerReply,
  ratingsControllerShop,
} from '@/shared/api/generated/shop-ratings/shop-ratings';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useSellerReviews(shopId: string | undefined, enabled: boolean) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['ratings', 'shop', shopId],
    queryFn: () => ratingsControllerShop(shopId!, { offset: 0 }),
    enabled: Boolean(enabled && shopId),
    meta: { skipErrorToast: true },
  });

  const replyMutation = useMutation({
    meta: { skipSuccessToast: true, skipErrorToast: true },
    mutationFn: ({ ratingId, text }: { ratingId: string; text: string }) =>
      ratingsControllerReply(
        ratingId,
        { text: text.trim() },
        { headers: { 'X-Shop-Id': shopId! } },
      ),
    onSuccess: (_, { ratingId }) => {
      setEditingId(null);
      setError(null);
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[ratingId];
        return next;
      });
      void queryClient.invalidateQueries({ queryKey: ['ratings'] });
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const startReply = (ratingId: string, existingReply: string | null) => {
    setError(null);
    setEditingId(ratingId);
    setDrafts((prev) => ({ ...prev, [ratingId]: existingReply ?? '' }));
  };

  const setDraft = (ratingId: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [ratingId]: value }));
  };

  const submitReply = (ratingId: string) => {
    const text = (drafts[ratingId] ?? '').trim();
    if (!text) return;
    setError(null);
    replyMutation.mutate({ ratingId, text });
  };

  return {
    query,
    editingId,
    setEditingId,
    drafts,
    setDraft,
    error,
    isSubmitting: replyMutation.isPending,
    startReply,
    submitReply,
  };
}
