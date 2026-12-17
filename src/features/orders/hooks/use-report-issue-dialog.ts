'use client';

import { useState } from 'react';

import type { DisputeEvidenceTag } from '@/modules/disputes/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { OrderIssueInput } from '../api/order-issue.api';

const ACCEPTED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
]);

const DISPUTE_KINDS = [
  'NOT_AS_DESCRIBED',
  'WRONG_ITEM',
  'MISSING_ITEM',
  'TRANSIT_DAMAGE',
] as const;

type DisputeKind = (typeof DISPUTE_KINDS)[number];

function requiredEvidenceTags(kind: DisputeKind): DisputeEvidenceTag[] {
  if (kind === 'MISSING_ITEM') return ['PARCEL', 'LABEL', 'RECEIVED_ITEMS'];
  if (kind === 'TRANSIT_DAMAGE') return ['PARCEL', 'LABEL', 'DAMAGE'];
  return ['ISSUE'];
}

const reportIssueSchema = z
  .object({
    productId: z.string().min(1, 'Please select an item.'),
    kind: z.enum(DISPUTE_KINDS),
    description: z
      .string()
      .max(2000, 'Description must be 2000 characters or less.')
      .refine((v) => v.trim().length > 0, {
        message: 'Please describe the issue.',
      }),
    files: z.array(z.custom<File>()),
  })
  .superRefine((data, ctx) => {
    const hasInvalidFile =
      data.files.length === 0 ||
      data.files.length > 10 ||
      data.files.some(
        (f) =>
          !ACCEPTED_MEDIA_TYPES.has(f.type) ||
          f.size === 0 ||
          f.size > (f.type.startsWith('video/') ? 100 : 10) * 1024 * 1024,
      );
    if (hasInvalidFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['files'],
        message:
          'Attach 1 to 10 JPG, PNG, WebP, MP4 or WebM files (images up to 10 MB, videos up to 100 MB).',
      });
    }
  });

type ReportIssueFormValues = z.input<typeof reportIssueSchema>;

export function useReportIssueDialog({
  items,
  report,
  pending,
  error,
}: {
  items: { id: string; title: string }[];
  report: (input: OrderIssueInput, onSuccess: () => void) => void;
  pending: boolean;
  error: unknown;
}) {
  const [open, setOpen] = useState(false);

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<ReportIssueFormValues>({
    mode: 'onChange',
    resolver: zodResolver(reportIssueSchema),
    defaultValues: {
      productId: items[0]?.id ?? '',
      kind: 'NOT_AS_DESCRIBED',
      description: '',
      files: [],
    },
  });

  const productId = useWatch({ control, name: 'productId' }) ?? '';
  const description = useWatch({ control, name: 'description' }) ?? '';
  const files = useWatch({ control, name: 'files' }) ?? [];

  const setFiles = (nextFiles: File[]) => {
    setValue('files', nextFiles, { shouldValidate: true });
  };

  const openDialog = () => {
    reset({
      productId: items[0]?.id ?? '',
      kind: 'NOT_AS_DESCRIBED',
      description: '',
      files: [],
    });
    setOpen(true);
  };

  const onSubmit = handleSubmit((values) => {
    report(
      {
        productId: values.productId,
        kind: values.kind,
        description: values.description,
        files: values.files,
        tags: requiredEvidenceTags(values.kind),
      },
      () => setOpen(false),
    );
  });

  const validationError =
    errors.files?.message ??
    errors.productId?.message ??
    errors.description?.message;

  const displayError =
    validationError ?? (error ? getApiErrorMessage(error) : null);

  return {
    open,
    setOpen,
    openDialog,
    register,
    files,
    setFiles,
    displayError,
    isSubmitDisabled: pending || !productId || !description.trim(),
    handleSubmit: onSubmit,
  };
}
