'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

import { useInvitationClock } from '@/modules/shop/hooks/use-invitation-clock';
import { shopMembershipsQueryKey } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  getShopControllerFindMyInvitationsQueryKey,
  useShopControllerAccept,
  useShopControllerFindMyInvitations,
} from '@/shared/api/query-generated/shops/shops';
import { useUserControllerGetMe } from '@/shared/api/query-generated/users/users';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useAccountPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const addToast = useToastStore((s) => s.addToast);

  const enabled = status === 'authenticated' && !session?.error;
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const profileQuery = useUserControllerGetMe({
    query: { enabled },
  });

  const invitationsQuery = useShopControllerFindMyInvitations({
    query: { enabled, meta: { skipErrorToast: true } },
  });

  const acceptInvitation = useShopControllerAccept({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const profile = profileQuery.data?.data;
  const invitations = invitationsQuery.data?.data ?? [];
  const now = useInvitationClock(invitations.length > 0);

  const handleAcceptInvitation = (invitationId: string) => {
    acceptInvitation.mutate(
      { invitationId },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getShopControllerFindMyInvitationsQueryKey(),
          });
          await queryClient.invalidateQueries({
            queryKey: shopMembershipsQueryKey,
          });
          addToast({
            type: 'success',
            title: 'Shop invitation accepted',
            description: 'You can now access the seller workspace.',
            durationMs: 3500,
          });
        },
        onError: (error) => {
          addToast({
            type: 'error',
            title: 'Could not accept invitation',
            description: getApiErrorMessage(error),
            durationMs: 4000,
          });
        },
      },
    );
  };

  const handleSearch = (value: string) => {
    router.push(`/products?search=${encodeURIComponent(value)}`);
  };

  return {
    status,
    enabled,
    userId: session?.user.id,
    editProfileOpen,
    setEditProfileOpen,
    profile,
    isProfilePending: profileQuery.isPending,
    isProfileError: profileQuery.isError,
    refetchProfile: () => void profileQuery.refetch(),
    invitations,
    now,
    isAcceptingInvitation: acceptInvitation.isPending,
    handleAcceptInvitation,
    handleSearch,
  };
}
