'use client';

import { type ChangeEvent, type FormEvent, useState } from 'react';

import type {
  ProductControllerFindManaged200Data,
  ShippingControllerUpdatePackage200,
} from '@/shared/api/models';
import { useShippingControllerUpdatePackage } from '@/shared/api/query-generated/shipping/shipping';

import { parsePackageForm } from '../utils/parse-package-form';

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
  const [error, setError] = useState('');
  const [packageValues, setPackageValues] = useState({
    weightGrams: product.shippingPackage?.weightGrams ?? '',
    lengthCm: product.shippingPackage?.lengthCm ?? '',
    widthCm: product.shippingPackage?.widthCm ?? '',
    heightCm: product.shippingPackage?.heightCm ?? '',
  });

  const save = useShippingControllerUpdatePackage({
    request: { headers: { 'X-Shop-Id': shopId } },
    mutation: {
      onMutate: onBeforeSave,
      meta: { skipSuccessToast: true, skipErrorToast: true },
    },
  });

  const editable = ['DRAFT', 'ACTIVE', 'INACTIVE'].includes(product.status);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editable || disabled || save.isPending) return;
    const result = parsePackageForm(new FormData(event.currentTarget));
    if (!result.success) {
      setError('Enter a valid positive weight and package dimensions.');
      return;
    }
    setError('');
    onSaving(true);
    save.mutate(
      { productId: product.id, data: result.data },
      {
        onSuccess: onSaved,
        onError: onRefresh,
        onSettled: () => onSaving(false),
      },
    );
  };

  const handleChange = (event: ChangeEvent<HTMLFormElement>) => {
    onDirty();
    setError('');
    const formData = new FormData(event.currentTarget);
    setPackageValues({
      weightGrams: (formData.get('weightGrams') as string) ?? '',
      lengthCm: (formData.get('lengthCm') as string) ?? '',
      widthCm: (formData.get('widthCm') as string) ?? '',
      heightCm: (formData.get('heightCm') as string) ?? '',
    });
  };

  const currentWeight = Number(packageValues.weightGrams) || 350;
  const currentL = Number(packageValues.lengthCm) || 25;
  const currentW = Number(packageValues.widthCm) || 20;
  const currentH = Number(packageValues.heightCm) || 5;
  const volumetricWeightGrams = Math.round(
    (currentL * currentW * currentH) / 5,
  );

  return {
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
    handleSubmit,
    handleChange,
  };
}
