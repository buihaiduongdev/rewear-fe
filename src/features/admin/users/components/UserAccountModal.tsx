'use client';

import type { UserControllerFindAll200DataDataItem } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Select } from '@/shared/components/ui/select';
import { ShieldCheck, UserCog } from 'lucide-react';

import { useUserAccountModal } from '../hooks/use-user-account-modal';

export function UserAccountModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserControllerFindAll200DataDataItem;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const { register, error, isPending, handleSubmit } = useUserAccountModal({
    user,
    onSaved,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-rewear-border max-w-[480px] rounded-none border p-8">
        <DialogTitle>Account details</DialogTitle>
        <DialogDescription>
          {user.fullName} ({user.email})
        </DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <label className="grid gap-1.5 text-sm font-semibold">
            Account status
            <Select
              icon={<ShieldCheck size={14} aria-hidden="true" />}
              {...register('status')}
              className="rounded-none bg-white font-normal"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Suspended / Inactive</option>
            </Select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Role
            <Select
              icon={<UserCog size={14} aria-hidden="true" />}
              {...register('role')}
              className="rounded-none bg-white font-normal"
            >
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </Select>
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
              className="border-rewear-border min-h-11 rounded-none border px-4 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-rewear-accent text-rewear-text min-h-11 rounded-none px-5 text-sm font-semibold disabled:opacity-50"
            >
              {isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
