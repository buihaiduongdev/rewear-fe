'use client';

import { type FormEvent, useState } from 'react';

import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';
import {
  getShopControllerListQueryKey,
  useShopControllerInvite,
} from '@/shared/api/query-generated/shops/shops';
import { useToastStore } from '@/shared/stores/toast.store';
import { useQueryClient } from '@tanstack/react-query';

import { toggleStringId } from '../utils/seller-permissions.util';
import { TeamAccessDialogShell } from './TeamAccessDialogShell';

export function InviteMemberDialog({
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

  const [email, setEmail] = useState('');
  const [roleIds, setRoleIds] = useState<string[]>(
    roles[0] ? [roles[0].id] : [],
  );
  const [validationError, setValidationError] = useState('');

  const inviteMutation = useShopControllerInvite({
    mutation: { meta: { skipSuccessToast: true, skipErrorToast: true } },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      setValidationError('Enter a valid team member email address.');
      return;
    }
    setValidationError('');

    inviteMutation.mutate(
      {
        shopId,
        data: { email: normalized, roleIds },
      },
      {
        onSuccess: async () => {
          await queryClient.invalidateQueries({
            queryKey: getShopControllerListQueryKey(shopId),
          });
          addToast({
            type: 'success',
            title: 'Invitation sent',
            description: `Sent a team invite to ${normalized}.`,
            durationMs: 3000,
          });
          onClose();
        },
      },
    );
  };

  return (
    <TeamAccessDialogShell
      title="Team access"
      description="Owner: shop settings, funds and team. Staff: assigned roles only."
      error={inviteMutation.error}
      isPending={inviteMutation.isPending}
      pendingLabel="Sending…"
      submitLabel="Send invitation"
      noValidate
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="space-y-1">
        <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
          <label
            htmlFor="invite-member-email"
            className="block text-sm font-semibold"
          >
            Member email
          </label>
          <input
            id="invite-member-email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="staff@example.com"
            className="h-6 w-full bg-transparent text-base focus:outline-none"
          />
        </div>
        {validationError && (
          <p role="alert" className="text-destructive text-xs">
            {validationError}
          </p>
        )}
      </div>

      {roles.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Assign roles</legend>
          <div className="space-y-1">
            {roles.map((role) => (
              <label
                key={role.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={roleIds.includes(role.id)}
                  onChange={() =>
                    setRoleIds((prev) => toggleStringId(prev, role.id))
                  }
                  className="border-rewear-border size-4"
                />
                <span>{role.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </TeamAccessDialogShell>
  );
}
