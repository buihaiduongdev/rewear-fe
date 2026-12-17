'use client';

import { type ChangeEvent, useState } from 'react';

import {
  type ShopProfileFormValues,
  shopProfileSchema,
} from '@/modules/shop/utils/shop-profile-schema';
import { uploadShopLogo } from '@/modules/shop/api/shop-logo';
import { shopMembershipsQueryKey } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { shopControllerUpdate } from '@/shared/api/generated/shops/shops';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import {
  getShopControllerFindOneQueryKey,
  useShopControllerUpdate,
} from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';

export function useSellerSettings({
  shopId,
  initialName,
  initialDescription,
}: {
  shopId: string;
  initialName: string;
  initialDescription: string;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  const [logoError, setLogoError] = useState('');

  const {
    register,
    control,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<
    ShopProfileFormValues,
    unknown,
    z.output<typeof shopProfileSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(shopProfileSchema),
    defaultValues: {
      name: initialName,
      description: initialDescription,
    },
  });

  const name = useWatch({ control, name: 'name' }) ?? initialName;

  const updateShop = useShopControllerUpdate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const refreshShop = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: shopMembershipsQueryKey }),
      queryClient.invalidateQueries({
        queryKey: getShopControllerFindOneQueryKey(shopId),
      }),
    ]);

  const updateLogo = useMutation({
    mutationFn: async (file: File) => {
      const logoMediaId = await uploadShopLogo(file);
      return shopControllerUpdate(shopId, { logoMediaId });
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: async () => {
      await refreshShop();
      addToast({
        type: 'success',
        title: 'Shop logo updated',
        durationMs: 3000,
      });
    },
    onError: (error) => setLogoError(getApiErrorMessage(error)),
  });

  const handleSaveProfile = handleSubmit((values) => {
    updateShop.mutate(
      {
        shopId,
        data: {
          name: values.name,
          description: values.description || null,
        },
      },
      {
        onSuccess: async () => {
          await refreshShop();
          addToast({
            type: 'success',
            title: 'Shop settings saved',
            durationMs: 3000,
          });
        },
      },
    );
  });

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isImageUploadFile(file)) {
      setLogoError(IMAGE_UPLOAD_FILE_ERROR);
      return;
    }

    setLogoError('');
    updateLogo.mutate(file);
  };

  const validationError =
    errors.name?.message ?? errors.description?.message ?? '';

  return {
    register,
    name,
    clearProfileErrors: () => clearErrors(),
    logoError,
    logoUploading: updateLogo.isPending,
    validationError,
    updateError: updateShop.error,
    isSavingProfile: updateShop.isPending,
    handleSaveProfile,
    handleLogoChange,
  };
}
