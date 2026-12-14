'use client';

import type {
  ProductControllerFindManaged200Data,
  ShippingControllerUpdatePackage200,
  ShippingControllerUpdatePackageBody as PackageUpdateInput,
} from '@/shared/api/models';
import { useShippingControllerUpdatePackage } from '@/shared/api/query-generated/shipping/shipping';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import {
  packageFormSchema,
  type PackageFormValues,
} from '../utils/parse-package-form';

export function usePackageForm({
  product,
  shopId,
  disabled,
  onBeforeSave,
  onDirty,
  onSaving,
  onSaved,
  onRefresh,
}: {
  product: ProductControllerFindManaged200Data;
  shopId: string;
  disabled: boolean;
  onBeforeSave: () => Promise<void>;
  onDirty: () => void;
  onSaving: (saving: boolean) => void;
  onSaved: (response: ShippingControllerUpdatePackage200) => void;
  onRefresh: () => void;
}) {
  const {
    register,
    control,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<PackageFormValues, unknown, PackageUpdateInput>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: {
      weightGrams: product.shippingPackage?.weightGrams ?? '',
      lengthCm: product.shippingPackage?.lengthCm ?? '',
      widthCm: product.shippingPackage?.widthCm ?? '',
      heightCm: product.shippingPackage?.heightCm ?? '',
    },
  });

  const packageValues = useWatch({ control });

  const save = useShippingControllerUpdatePackage({
    request: { headers: { 'X-Shop-Id': shopId } },
    mutation: {
      onMutate: onBeforeSave,
      meta: { skipSuccessToast: true, skipErrorToast: true },
    },
  });

  const editable = ['DRAFT', 'ACTIVE', 'INACTIVE'].includes(product.status);

  const onSubmit = handleSubmit((data) => {
    if (!editable || disabled || save.isPending) return;
    onSaving(true);
    save.mutate(
      { productId: product.id, data },
      {
        onSuccess: onSaved,
        onError: onRefresh,
        onSettled: () => onSaving(false),
      },
    );
  });

  const handleFieldChange = () => {
    onDirty();
    clearErrors();
  };

  const hasValidationError = Boolean(
    errors.weightGrams ||
      errors.lengthCm ||
      errors.widthCm ||
      errors.heightCm,
  );
  const error = hasValidationError
    ? 'Enter a valid positive weight and package dimensions.'
    : '';

  const currentWeight = Number(packageValues.weightGrams) || 350;
  const currentL = Number(packageValues.lengthCm) || 25;
  const currentW = Number(packageValues.widthCm) || 20;
  const currentH = Number(packageValues.heightCm) || 5;
  const volumetricWeightGrams = Math.round(
    (currentL * currentW * currentH) / 5,
  );

  return {
    register,
    error,
    saveError: save.isError ? save.error : null,
    isSaving: save.isPending,
    editable,
    packageValues,
    currentWeight,
    currentL,
    currentW,
    currentH,
    volumetricWeightGrams,
    handleSubmit: onSubmit,
    handleFieldChange,
  };
}
