'use client';

import { useRef, useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  ratingsControllerMine,
  ratingsControllerUpsert,
} from '@/shared/api/generated/shop-ratings/shop-ratings';
import { uploadMedia } from '@/shared/api/media-upload';
import { orvalRequest } from '@/shared/api/orval-request';
import { useToastStore } from '@/shared/stores/toast.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import {
  getReviewAttachments,
  isReviewFile,
  MAX_REVIEW_FILES,
} from '../rating-attachments';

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
  shopId,
  enabled,
}: {
  orderId: string;
  shopId: string;
  enabled: boolean;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [open, setOpen] = useState(false);
  const [retainedIds, setRetainedIds] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState('');
  const uploaded = useRef(new Map<File, string>());
  const eligibility = useQuery({
    queryKey: ['ratings', 'eligibility', orderId],
    queryFn: () =>
      orvalRequest<{ data: { eligible: boolean } }>({
        method: 'GET',
        url: `/api/ratings/orders/${encodeURIComponent(orderId)}/eligibility`,
      }),
    enabled,
    retry: false,
  });
  const eligible = enabled && eligibility.data?.data.eligible === true;

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<RateShopFormValues, unknown, z.output<typeof rateShopSchema>>({
    mode: 'onChange',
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
    enabled: eligible,
  });

  const existing = (myRatingsQuery.data?.data ?? []).find(
    (item) => item.shopId === shopId,
  );

  const submitMutation = useMutation({
    mutationFn: async (values: z.output<typeof rateShopSchema>) => {
      const mediaIds = [...retainedIds];
      for (const file of files) {
        const id =
          uploaded.current.get(file) ?? (await uploadMedia(file, 'public'));
        uploaded.current.set(file, id);
        mediaIds.push(id);
      }
      return ratingsControllerUpsert({
        orderId,
        stars: values.stars,
        comment: values.comment ? values.comment : null,
        mediaIds,
      });
    },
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
    setFiles([]);
    setRetainedIds(existing?.mediaIds ?? []);
    setFileError('');
    uploaded.current.clear();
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

  const addFiles = (added: File[]) => {
    if (retainedIds.length + files.length + added.length > MAX_REVIEW_FILES) {
      setFileError('A review can have up to 6 attachments.');
      return;
    }
    if (!added.every(isReviewFile)) {
      setFileError(
        'Choose JPG, PNG or WebP up to 10 MB, or MP4 or WebM up to 50 MB.',
      );
      return;
    }
    setFileError('');
    setFiles((current) => [...current, ...added]);
  };

  const error =
    (fileError || undefined) ??
    errors.stars?.message ??
    errors.comment?.message ??
    (submitMutation.error ? getApiErrorMessage(submitMutation.error) : null);

  return {
    open,
    eligible,
    setOpen,
    handleOpen,
    stars,
    setStars,
    register,
    error,
    existing,
    files,
    retainedAttachments: existing
      ? getReviewAttachments(existing).filter((item) =>
          retainedIds.includes(item.id),
        )
      : [],
    addFiles,
    removeFile: (index: number) => {
      setFileError('');
      setFiles((current) =>
        current.filter((_, position) => position !== index),
      );
    },
    removeAttachment: (id: string) => {
      setFileError('');
      setRetainedIds((current) => current.filter((item) => item !== id));
    },
    isPending: submitMutation.isPending,
    handleSubmit: onSubmit,
  };
}
