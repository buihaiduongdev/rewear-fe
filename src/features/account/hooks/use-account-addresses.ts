'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  getUserAddressControllerFindAllQueryKey,
  useUserAddressControllerFindAll,
  useUserAddressControllerRemove,
  useUserAddressControllerUpdate,
} from '@/shared/api/query-generated/user-addresses/user-addresses';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

import {
  type AddressRecord,
  toAddressFormValues,
} from '../utils/account-address.util';

export function useAccountAddresses({
  enabled,
  userId,
}: {
  enabled: boolean;
  userId?: string;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressRecord | null>(
    null,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const addressesQuery = useUserAddressControllerFindAll({
    query: { enabled },
  });

  const updateAddress = useUserAddressControllerUpdate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const removeAddress = useUserAddressControllerRemove({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const addresses = addressesQuery.data?.data ?? [];

  const invalidateAddresses = async () => {
    await queryClient.invalidateQueries({
      queryKey: getUserAddressControllerFindAllQueryKey(),
    });
    await queryClient.invalidateQueries({
      queryKey: ['/api/user-addresses', userId],
    });
  };

  const handleSetDefault = (addressId: string) => {
    setActionError('');
    updateAddress.mutate(
      {
        id: addressId,
        data: { isDefault: true },
      },
      {
        onSuccess: async () => {
          await invalidateAddresses();
          addToast({
            type: 'success',
            title: 'Default address updated',
            durationMs: 3000,
          });
        },
        onError: (error) => setActionError(getApiErrorMessage(error)),
      },
    );
  };

  const handleDelete = (addressId: string) => {
    setActionError('');
    removeAddress.mutate(
      { id: addressId },
      {
        onSuccess: async () => {
          setConfirmDeleteId(null);
          await invalidateAddresses();
          addToast({
            type: 'success',
            title: 'Address removed',
            durationMs: 3000,
          });
        },
        onError: (error) => setActionError(getApiErrorMessage(error)),
      },
    );
  };

  const openNewAddressDialog = () => {
    setEditingAddress(null);
    setAddressDialogOpen(true);
  };

  const openEditAddressDialog = (address: AddressRecord) => {
    setEditingAddress(address);
    setAddressDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setAddressDialogOpen(open);
    if (!open) setEditingAddress(null);
  };

  const handleAddressSaved = () => {
    void invalidateAddresses();
    addToast({
      type: 'success',
      title: editingAddress ? 'Address updated' : 'Address added',
      durationMs: 3000,
    });
  };

  return {
    addresses,
    isPending: addressesQuery.isPending,
    isError: addressesQuery.isError,
    refetch: () => void addressesQuery.refetch(),
    isMutating: updateAddress.isPending || removeAddress.isPending,
    isRemoving: removeAddress.isPending,
    addressDialogOpen,
    editingAddressId: editingAddress?.id,
    editingInitialValues: toAddressFormValues(editingAddress),
    confirmDeleteId,
    setConfirmDeleteId,
    actionError,
    handleSetDefault,
    handleDelete,
    openNewAddressDialog,
    openEditAddressDialog,
    handleDialogOpenChange,
    handleAddressSaved,
  };
}
