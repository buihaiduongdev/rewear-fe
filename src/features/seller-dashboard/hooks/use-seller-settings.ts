'use client';

import { type ChangeEvent, type FormEvent, useState } from 'react';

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
import { useMutation, useQueryClient } from '@tanstack/react-query';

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

  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [logoError, setLogoError] = useState('');
  const [validationError, setValidationError] = useState('');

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

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('Shop name is required.');
      return;
    }
    setValidationError('');

    updateShop.mutate(
      {
        shopId,
        data: {
          name: trimmedName,
          description: description.trim() || null,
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
  };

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

  return {
    name,
    setName,
    description,
    setDescription,
    logoError,
    logoUploading: updateLogo.isPending,
    validationError,
    setValidationError,
    updateError: updateShop.error,
    isSavingProfile: updateShop.isPending,
    handleSaveProfile,
    handleLogoChange,
  };
}
