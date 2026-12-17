'use client';

import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';
import {
  getShopControllerListQueryKey,
  useShopControllerInvite,
} from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { toggleStringId } from '../utils/seller-permissions.util';

const inviteMemberSchema = z.object({
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .refine((v) => v.length > 0 && v.includes('@'), {
      message: 'Enter a valid team member email address.',
    }),
  roleIds: z.array(z.string()),
});

type InviteMemberFormValues = z.input<typeof inviteMemberSchema>;

export function useInviteMemberDialog({
  shopId,
  roles,
  onClose,
}: {
  shopId: string;
  roles: ShopRoleControllerList200DataItem[];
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
    InviteMemberFormValues,
    unknown,
    z.output<typeof inviteMemberSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      email: '',
      roleIds: roles[0] ? [roles[0].id] : [],
    },
  });

  const roleIds = useWatch({ control, name: 'roleIds' }) ?? [];

  const inviteMutation = useShopControllerInvite({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const toggleRole = (roleId: string) => {
    setValue('roleIds', toggleStringId(roleIds, roleId));
  };

  const onSubmit = handleSubmit((values) => {
    inviteMutation.mutate(
      {
        shopId,
        data: { email: values.email, roleIds: values.roleIds },
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getShopControllerListQueryKey(shopId),
          });
          addToast({
            type: 'success',
            title: 'Invitation sent',
            description: `Sent a team invite to ${values.email}.`,
            durationMs: 3000,
          });
          onClose();
        },
      },
    );
  });

  return {
    register,
    clearEmailError: () => clearErrors('email'),
    roleIds,
    toggleRole,
    validationError: errors.email?.message ?? '',
    mutationError: inviteMutation.error,
    isPending: inviteMutation.isPending,
    handleSubmit: onSubmit,
  };
}
