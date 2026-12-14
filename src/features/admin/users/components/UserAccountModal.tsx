'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type {
  UserControllerFindAll200DataDataItem,
  UserControllerUpdateBodyRole,
  UserControllerUpdateBodyStatus,
} from '@/shared/api/models';
import { useUserControllerUpdate } from '@/shared/api/query-generated/users/users';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export function UserAccountModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserControllerFindAll200DataDataItem;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [role, setRole] = useState<UserControllerUpdateBodyRole>(user.role);
  const [status, setStatus] = useState<UserControllerUpdateBodyStatus>(
    user.status,
  );
  const [error, setError] = useState('');

  const updateMutation = useUserControllerUpdate({
    mutation: {
      meta: { skipSuccessToast: true, skipErrorToast: true },
      onSuccess: () => void onSaved(),
      onError: (err) => setError(getApiErrorMessage(err)),
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[480px] rounded-lg border p-8">
        <DialogTitle>Account details</DialogTitle>
        <DialogDescription>
          {user.fullName} ({user.email})
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            updateMutation.mutate({
              id: user.id,
              data: { role, status },
            });
          }}
        >
          <label className="grid gap-1.5 text-sm font-semibold">
            Account status
            <select
              value={status ?? 'ACTIVE'}
              onChange={(e) =>
                setStatus(e.target.value as UserControllerUpdateBodyStatus)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Suspended / Inactive</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Role
            <select
              value={role ?? 'USER'}
              onChange={(e) =>
                setRole(e.target.value as UserControllerUpdateBodyRole)
              }
              className="border-rewear-border min-h-11 rounded-lg border bg-white px-3 font-normal"
            >
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          {error && (
            <p role="alert" className="text-sm text-[#BA1A1A]">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="border-rewear-border min-h-11 rounded-lg border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-lg px-5 text-sm font-semibold disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
