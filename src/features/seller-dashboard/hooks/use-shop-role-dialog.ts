'use client';

import { type FormEvent, useState } from 'react';

import type {
  ShopRoleControllerCreateBodyPermissionsItem,
  ShopRoleControllerList200DataItem,
} from '@/shared/api/models';
import {
  getShopRoleControllerListQueryKey,
  useShopRoleControllerCreate,
  useShopRoleControllerUpdate,
} from '@/shared/api/query-generated/shop-roles/shop-roles';
import { getShopControllerFindMembersQueryKey } from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

import { toggleStringId } from '../utils/seller-permissions.util';

export function useShopRoleDialog({
  shopId,
  editingRole,
  onClose,
}: {
  shopId: string;
  editingRole: ShopRoleControllerList200DataItem | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [roleName, setRoleName] = useState(editingRole?.name ?? '');
  const [rolePermissions, setRolePermissions] = useState<string[]>(
    editingRole ? [...editingRole.permissions] : ['product.view', 'order.view'],
  );
  const [validationError, setValidationError] = useState('');

  const createRoleMutation = useShopRoleControllerCreate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });
  const updateRoleMutation = useShopRoleControllerUpdate({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const isPending =
    createRoleMutation.isPending || updateRoleMutation.isPending;
  const mutationError = createRoleMutation.error || updateRoleMutation.error;

  const togglePermission = (permission: string) => {
    setRolePermissions((prev) => toggleStringId(prev, permission));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = roleName.trim();
    if (!trimmed) {
      setValidationError('Role name is required.');
      return;
    }
    setValidationError('');

    const permissions =
      rolePermissions as ShopRoleControllerCreateBodyPermissionsItem[];

    const onSuccess = async () => {
      await queryClient.invalidateQueries({
        queryKey: getShopRoleControllerListQueryKey(shopId),
      });
      await queryClient.invalidateQueries({
        queryKey: getShopControllerFindMembersQueryKey(shopId),
      });
      addToast({
        type: 'success',
        title: editingRole ? 'Role updated' : 'Role created',
        durationMs: 3000,
      });
      onClose();
    };

    if (editingRole) {
      updateRoleMutation.mutate(
        {
          shopId,
          roleId: editingRole.id,
          data: { name: trimmed, permissions },
        },
        { onSuccess },
      );
      return;
    }
    createRoleMutation.mutate(
      {
        shopId,
        data: { name: trimmed, permissions },
      },
      { onSuccess },
    );
  };

  return {
    roleName,
    setRoleName,
    rolePermissions,
    validationError,
    setValidationError,
    isPending,
    mutationError,
    togglePermission,
    handleSubmit,
  };
}
