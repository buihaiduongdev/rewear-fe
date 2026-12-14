'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  ratingsControllerMine,
  ratingsControllerUpsert,
} from '@/shared/api/generated/shop-ratings/shop-ratings';
import { useToastStore } from '@/shared/stores/toast.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const rateShopSchema = z.object({
  stars: z.number().int().min(1).max(5),
  comment: z
    .string()
    .max(5000, 'Comment must be 5000 characters or less.')
    .transform((v) => v.trim()),
});

type RateShopFormValues = z.input<typeof rateShopSchema>;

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

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<RateShopFormValues, unknown, z.output<typeof rateShopSchema>>({
    resolver: zodResolver(rateShopSchema),
    defaultValues: {
      stars: 5,
      comment: '',
    },
  });

  const stars = useWatch({ control, name: 'stars' });

  const myRatingsQuery = useQuery({
    queryKey: ['ratings', 'mine'],
    queryFn: () => ratingsControllerMine({ offset: 0 }),
    enabled,
  });

  const existing = (myRatingsQuery.data?.data ?? []).find(
    (item) => item.orderId === orderId,
  );

  const submitMutation = useMutation({
    mutationFn: (values: z.output<typeof rateShopSchema>) =>
      ratingsControllerUpsert({
        orderId,
        stars: values.stars,
        comment: values.comment ? values.comment : null,
        mediaIds: [],
      }),
    onSuccess: () => {
      setOpen(false);
      addToast({
        type: 'success',
        title: existing ? 'Rating updated' : 'Thank you for rating the shop',
        durationMs: 3500,
      });
      void queryClient.invalidateQueries({ queryKey: ['ratings'] });
    },
  });

  const handleOpen = () => {
    submitMutation.reset();
    reset({
      stars: existing?.stars ?? 5,
      comment: existing?.comment ?? '',
    });
    setOpen(true);
  };

  const setStars = (value: number) => {
    setValue('stars', value, { shouldValidate: true });
  };

  const onSubmit = handleSubmit((values) => {
    submitMutation.mutate(values);
  });

  const error =
    errors.stars?.message ??
    errors.comment?.message ??
    (submitMutation.error ? getApiErrorMessage(submitMutation.error) : null);

  return {
    open,
    setOpen,
    handleOpen,
    stars,
    setStars,
    register,
    error,
    existing,
    isPending: submitMutation.isPending,
    handleSubmit: onSubmit,
  };
}
