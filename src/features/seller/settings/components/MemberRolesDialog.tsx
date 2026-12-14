'use client';

import { type FormEvent, useState } from 'react';

import type {
  ShopControllerFindMembers200DataItem,
  ShopRoleControllerList200DataItem,
} from '@/shared/api/models';
import { useShopRoleControllerAssign } from '@/shared/api/query-generated/shop-roles/shop-roles';
import { getShopControllerFindMembersQueryKey } from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

import { toggleStringId } from '../utils/seller-permissions.util';
import { TeamAccessDialogShell } from './TeamAccessDialogShell';

export function MemberRolesDialog({
  shopId,
  member,
  roles,
  onClose,
}: {
  shopId: string;
  member: ShopControllerFindMembers200DataItem;
  roles: ShopRoleControllerList200DataItem[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>(
    member.roles.map((r) => r.id),
  );

  const assignRoleMutation = useShopRoleControllerAssign({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    assignRoleMutation.mutate(
      {
        shopId,
        memberId: member.id,
        data: { roleIds: selectedRoleIds },
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getShopControllerFindMembersQueryKey(shopId),
          });
          addToast({
            type: 'success',
            title: 'Member roles updated',
            durationMs: 3000,
          });
          onClose();
        },
      },
    );
  };

  return (
    <TeamAccessDialogShell
      title="Member access"
      description={`${member.user.fullName} (${member.user.email})`}
      error={assignRoleMutation.error}
      isPending={assignRoleMutation.isPending}
      pendingLabel="Saving…"
      submitLabel="Done"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Assigned shop roles</legend>
        {roles.length === 0 ? (
          <p className="text-rewear-muted text-sm">
            Create a role first to assign permissions.
          </p>
        ) : (
          <div className="space-y-1">
            {roles.map((role) => (
              <label
                key={role.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={selectedRoleIds.includes(role.id)}
                  onChange={() =>
                    setSelectedRoleIds((prev) => toggleStringId(prev, role.id))
                  }
                  className="border-rewear-border size-4"
                />
                <span>{role.name}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>
    </TeamAccessDialogShell>
  );
}
