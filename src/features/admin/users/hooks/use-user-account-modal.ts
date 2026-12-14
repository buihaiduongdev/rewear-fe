'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { UserControllerFindAll200DataDataItem } from '@/shared/api/models';
import { useUserControllerUpdate } from '@/shared/api/query-generated/users/users';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const userAccountSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE']),
  role: z.enum(['USER', 'ADMIN']),
});

type UserAccountFormValues = z.input<typeof userAccountSchema>;

export function useUserAccountModal({
  user,
  onSaved,
}: {
  user: UserControllerFindAll200DataDataItem;
  onSaved: () => Promise<void>;
}) {
  const { register, handleSubmit } = useForm<UserAccountFormValues>({
    resolver: zodResolver(userAccountSchema),
    defaultValues: {
      status: user.status ?? 'ACTIVE',
      role: user.role ?? 'USER',
    },
  });

  const updateMutation = useUserControllerUpdate({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onSuccess: () => void onSaved(),
    },
  });

  const onSubmit = handleSubmit((values) => {
    updateMutation.mutate({
      id: user.id,
      data: { role: values.role, status: values.status },
    });
  });

  const error = updateMutation.error
    ? getApiErrorMessage(updateMutation.error)
    : '';

  return {
    register,
    error,
    isPending: updateMutation.isPending,
    handleSubmit: onSubmit,
  };
}
