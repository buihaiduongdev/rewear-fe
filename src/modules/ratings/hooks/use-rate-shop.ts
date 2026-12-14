'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  ratingsControllerMine,
  ratingsControllerUpsert,
} from '@/shared/api/generated/shop-ratings/shop-ratings';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useRateShop({
  orderId,
  enabled,
}: {
  orderId: string;
  enabled: boolean;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const myRatingsQuery = useQuery({
    queryKey: ['ratings', 'mine'],
    queryFn: () => ratingsControllerMine({ offset: 0 }),
    enabled,
  });

  const existing = (myRatingsQuery.data?.data ?? []).find(
    (item) => item.orderId === orderId,
  );

  const submitMutation = useMutation({
    mutationFn: () =>
      ratingsControllerUpsert({
        orderId,
        stars,
        comment: comment.trim() ? comment.trim() : null,
        mediaIds: [],
      }),
    onSuccess: () => {
      setOpen(false);
      setError(null);
      addToast({
        type: 'success',
        title: existing ? 'Rating updated' : 'Thank you for rating the shop',
        durationMs: 3500,
      });
      void queryClient.invalidateQueries({ queryKey: ['ratings'] });
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  });

  const handleOpen = () => {
    setStars(existing?.stars ?? 5);
    setComment(existing?.comment ?? '');
    setError(null);
    setOpen(true);
  };

  return {
    open,
    setOpen,
    handleOpen,
    stars,
    setStars,
    comment,
    setComment,
    error,
    existing,
    isPending: submitMutation.isPending,
    submit: () => submitMutation.mutate(),
  };
}
