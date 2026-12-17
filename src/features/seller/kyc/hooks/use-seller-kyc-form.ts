'use client';

import { type FormEvent, useRef } from 'react';

import { type ShopKycDetail, submitShopKyc } from '@/modules/kyc/api';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

const CCCD_NUMBER = /^\d{12}$/;

const sellerKycSchema = z.object({
  documentNumber: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => CCCD_NUMBER.test(v), {
      message: 'CCCD number must be 12 digits.',
    }),
  front: z
    .custom<File | null>()
    .nullable()
    .refine((f): f is File => Boolean(f && isImageUploadFile(f)), {
      message: IMAGE_UPLOAD_FILE_ERROR,
    }),
  back: z
    .custom<File | null>()
    .nullable()
    .refine((f): f is File => Boolean(f && isImageUploadFile(f)), {
      message: IMAGE_UPLOAD_FILE_ERROR,
    }),
});

type SellerKycFormValues = z.input<typeof sellerKycSchema>;

export function useSellerKycForm({
  shopId,
  defaultDocumentNumber = '',
  canSubmit,
  onSubmitted,
}: {
  shopId: string;
  defaultDocumentNumber?: string;
  canSubmit: boolean;
  onSubmitted: (application: ShopKycDetail) => void;
}) {
  const {
    register,
    control,
    setValue,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<SellerKycFormValues, unknown, z.output<typeof sellerKycSchema>>({
    mode: 'onChange',
    resolver: zodResolver(sellerKycSchema),
    defaultValues: {
      documentNumber: defaultDocumentNumber,
      front: null,
      back: null,
    },
  });

  const documentNumber = useWatch({ control, name: 'documentNumber' }) ?? '';
  const front = useWatch({ control, name: 'front' }) ?? null;
  const back = useWatch({ control, name: 'back' }) ?? null;

  const inFlightRef = useRef(false);
  const submitMutation = useMutation({
    mutationFn: (input: { documentNumber: string; front: File; back: File }) =>
      submitShopKyc(
        shopId,
        { documentNumber: input.documentNumber },
        input.front,
        input.back,
      ),
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: ({ data }) => onSubmitted(data),
    onSettled: () => {
      inFlightRef.current = false;
    },
  });

  const validNumber = CCCD_NUMBER.test(documentNumber.trim());
  const ready = Boolean(canSubmit && validNumber && front && back);

  const selectFile = (field: 'front' | 'back', file: File | null) => {
    const valid = !file || isImageUploadFile(file);
    setValue(field, valid ? file : null);
    if (!valid) {
      setError(field, { message: IMAGE_UPLOAD_FILE_ERROR });
    } else {
      clearErrors(field);
    }
    return valid;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || inFlightRef.current || submitMutation.isPending) return;
    inFlightRef.current = true;
    void handleSubmit(
      (values) => {
        submitMutation.mutate({
          documentNumber: values.documentNumber,
          front: values.front,
          back: values.back,
        });
      },
      () => {
        inFlightRef.current = false;
      },
    )(event);
  };

  const submitError = submitMutation.error
    ? getApiErrorMessage(submitMutation.error)
    : '';
  const fieldErrors = {
    documentNumber: errors.documentNumber?.message,
    front: errors.front?.message,
    back: errors.back?.message,
  };

  return {
    register,
    front,
    back,
    fieldErrors,
    error: submitError,
    submitting: submitMutation.isPending,
    ready,
    selectFile,
    handleSubmit: onSubmit,
  };
}
