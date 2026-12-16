'use client';

import { type FormEvent, useState } from 'react';

import { useRouter } from 'next/navigation';

import { useInvitationClock } from '@/modules/shop/hooks/use-invitation-clock';
import { shopMembershipsQueryKey } from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  getShopControllerFindMyInvitationsQueryKey,
  useShopControllerAccept,
  useShopControllerFindMyInvitations,
} from '@/shared/api/query-generated/shops/shops';
import {
  getUserControllerGetMeQueryKey,
  useUserControllerGetMe,
  useUserControllerUpdateMe,
} from '@/shared/api/query-generated/users/users';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export function useAccountPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status, update: updateSession } = useSession();
  const addToast = useToastStore((s) => s.addToast);

  const enabled = status === 'authenticated' && !session?.error;
  const [draftFullName, setDraftFullName] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');

  const profileQuery = useUserControllerGetMe({
    query: { enabled },
  });

  const invitationsQuery = useShopControllerFindMyInvitations({
    query: { enabled, meta: { skipErrorToast: true } },
  });

  const acceptInvitation = useShopControllerAccept({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const updateProfile = useUserControllerUpdateMe({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const profile = profileQuery.data?.data;
  const fullName = draftFullName ?? profile?.fullName ?? '';
  const isProfileDirty =
    Boolean(profile) && fullName.trim() !== (profile?.fullName ?? '');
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

  const handleFullNameChange = (value: string) => {
    setDraftFullName(value);
    if (validationError) setValidationError('');
  };

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed) {
      setValidationError('Display name is required.');
      return;
    }
    setValidationError('');

    updateProfile.mutate(
      { data: { fullName: trimmed } },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getUserControllerGetMeQueryKey(),
          });
          await updateSession({ fullName: trimmed });
          setDraftFullName(null);
          addToast({
            type: 'success',
            title: 'Profile updated',
            description: 'Your display name has been saved.',
            durationMs: 3000,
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
    profile,
    fullName,
    isProfileDirty,
    validationError,
    isSavingProfile: updateProfile.isPending,
    saveProfileError: updateProfile.error
      ? getApiErrorMessage(updateProfile.error)
      : '',
    handleFullNameChange,
    handleSaveProfile,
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
