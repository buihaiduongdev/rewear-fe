'use client';

import { useState } from 'react';

import { useInvitationClock } from '@/modules/shop/hooks/use-invitation-clock';
import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ShopControllerFindMembers200DataItem } from '@/shared/api/models';
import { useShopRoleControllerList } from '@/shared/api/query-generated/shop-roles/shop-roles';
import {
  getShopControllerFindMembersQueryKey,
  getShopControllerListQueryKey,
  useShopControllerFindMembers,
  useShopControllerList,
  useShopControllerRemoveMember,
  useShopControllerRevoke,
} from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

export function useSellerTeam({
  shopId,
  isOwner,
}: {
  shopId: string;
  isOwner: boolean;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [assignMember, setAssignMember] =
    useState<ShopControllerFindMembers200DataItem | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [teamActionError, setTeamActionError] = useState('');

  const enabled = Boolean(shopId && isOwner);

  const membersQuery = useShopControllerFindMembers(shopId, {
    query: { enabled, meta: { skipErrorToast: true } },
  });

  const invitationsQuery = useShopControllerList(shopId, {
    query: { enabled, meta: { skipErrorToast: true } },
  });

  const rolesQuery = useShopRoleControllerList(shopId, {
    query: { enabled, meta: { skipErrorToast: true } },
  });

  const revokeMutation = useShopControllerRevoke({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });
  const removeMemberMutation = useShopControllerRemoveMember({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const invitations = invitationsQuery.data?.data ?? [];
  const now = useInvitationClock(invitations.length > 0);

  const handleRemoveMember = (memberId: string) => {
    setTeamActionError('');
    removeMemberMutation.mutate(
      { shopId, memberId },
      {
        onSuccess: async () => {
          setConfirmRemoveId(null);
          await queryClient.invalidateQueries({
            queryKey: getShopControllerFindMembersQueryKey(shopId),
          });
          addToast({
            type: 'success',
            title: 'Team member removed',
            durationMs: 3000,
          });
        },
        onError: (error) => setTeamActionError(getApiErrorMessage(error)),
      },
    );
  };

  const handleRevokeInvitation = (invitationId: string) => {
    setTeamActionError('');
    revokeMutation.mutate(
      { shopId, invitationId },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getShopControllerListQueryKey(shopId),
          });
          addToast({
            type: 'success',
            title: 'Invitation removed',
            durationMs: 3000,
          });
        },
        onError: (error) => setTeamActionError(getApiErrorMessage(error)),
      },
    );
  };

  return {
    inviteOpen,
    setInviteOpen,
    assignMember,
    setAssignMember,
    confirmRemoveId,
    setConfirmRemoveId,
    teamActionError,
    members: membersQuery.data?.data ?? [],
    isMembersPending: membersQuery.isPending,
    isMembersError: membersQuery.isError,
    refetchMembers: () => void membersQuery.refetch(),
    invitations,
    isInvitationsPending: invitationsQuery.isPending,
    roles: rolesQuery.data?.data ?? [],
    isRolesPending: rolesQuery.isPending,
    isRolesError: rolesQuery.isError,
    now,
    isRemovingMember: removeMemberMutation.isPending,
    isRevokingInvitation: revokeMutation.isPending,
    handleRemoveMember,
    handleRevokeInvitation,
  };
}
