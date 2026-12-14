'use client';

import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';

import { useInviteMemberDialog } from '../hooks/use-invite-member-dialog';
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
  const {
    register,
    clearEmailError,
    roleIds,
    toggleRole,
    validationError,
    mutationError,
    isPending,
    handleSubmit,
  } = useInviteMemberDialog({ shopId, roles, onClose });

  return (
    <TeamAccessDialogShell
      title="Team access"
      description="Owner: shop settings, funds and team. Staff: assigned roles only."
      error={mutationError}
      isPending={isPending}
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
            {...register('email', { onChange: clearEmailError })}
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
                  onChange={() => toggleRole(role.id)}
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
