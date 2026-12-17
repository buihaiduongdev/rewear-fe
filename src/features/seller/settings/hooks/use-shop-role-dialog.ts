'use client';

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
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { toggleStringId } from '../utils/seller-permissions.util';

const shopRoleSchema = z.object({
  name: z
    .string()
    .max(80, 'Role name must be 80 characters or less.')
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, { message: 'Role name is required.' }),
  permissions: z.array(z.string()),
});

type ShopRoleFormValues = z.input<typeof shopRoleSchema>;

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

  const {
    register,
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<
    ShopRoleFormValues,
    unknown,
    z.output<typeof shopRoleSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(shopRoleSchema),
    defaultValues: {
      name: editingRole?.name ?? '',
      permissions: editingRole
        ? [...editingRole.permissions]
        : ['product.view', 'order.view'],
    },
  });

  const rolePermissions = useWatch({ control, name: 'permissions' }) ?? [];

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
    setValue('permissions', toggleStringId(rolePermissions, permission));
  };

  const onSubmit = handleSubmit((values) => {
    const permissions =
      values.permissions as ShopRoleControllerCreateBodyPermissionsItem[];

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
          data: { name: values.name, permissions },
        },
        { onSuccess },
      );
      return;
    }
    createRoleMutation.mutate(
      {
        shopId,
        data: { name: values.name, permissions },
      },
      { onSuccess },
    );
  });

  return {
    register,
    clearNameError: () => clearErrors('name'),
    rolePermissions,
    validationError: errors.name?.message ?? '',
    isPending,
    mutationError,
    togglePermission,
    handleSubmit: onSubmit,
  };
}
