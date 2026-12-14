'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import { useShopRoleDialog } from '../hooks/use-shop-role-dialog';
import { PERMISSION_LABELS } from '../utils/seller-permissions.util';

export function ShopRoleDialog({
  shopId,
  editingRole,
  availablePermissions,
  onClose,
}: {
  shopId: string;
  editingRole: ShopRoleControllerList200DataItem | null;
  availablePermissions: string[];
  onClose: () => void;
}) {
  const {
    roleName,
    setRoleName,
    rolePermissions,
    validationError,
    setValidationError,
    isPending,
    mutationError,
    togglePermission,
    handleSubmit,
  } = useShopRoleDialog({ shopId, editingRole, onClose });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="border-rewear-border bg-rewear-surface max-h-[90dvh] max-w-[520px] overflow-y-auto rounded-none border p-6 sm:max-w-[520px] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-muted hover:text-rewear-text min-h-11 cursor-pointer text-sm font-semibold"
          >
            Close ×
          </button>
        </div>
        <DialogHeader className="gap-2">
          <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
            {editingRole ? 'Edit role' : 'Create role'}
          </DialogTitle>
          <DialogDescription className="text-rewear-muted text-sm">
            Choose which permissions members with this role receive.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="mt-2 space-y-5">
          <div className="space-y-1">
            <div className="bg-rewear-soft space-y-1.5 rounded-lg px-4 py-3">
              <label
                htmlFor="shop-role-name"
                className="block text-sm font-semibold"
              >
                Role name
              </label>
              <input
                id="shop-role-name"
                type="text"
                maxLength={80}
                value={roleName}
                onChange={(e) => {
                  setRoleName(e.target.value);
                  if (validationError) setValidationError('');
                }}
                placeholder="e.g. Catalog manager"
                className="h-6 w-full bg-transparent text-base focus:outline-none"
              />
            </div>
            {validationError && (
              <p role="alert" className="text-destructive text-xs">
                {validationError}
              </p>
            )}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Permissions</legend>
            <div className="grid gap-1 sm:grid-cols-2">
              {availablePermissions.map((permission) => (
                <label
                  key={permission}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={rolePermissions.includes(permission)}
                    onChange={() => togglePermission(permission)}
                    className="border-rewear-border size-4"
                  />
                  <span>{PERMISSION_LABELS[permission] ?? permission}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {!!mutationError && (
            <p role="alert" className="text-destructive text-sm">
              {getApiErrorMessage(mutationError)}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex min-h-12 w-full cursor-pointer items-center justify-center text-sm font-semibold transition disabled:opacity-50"
          >
            {isPending ? 'Saving…' : editingRole ? 'Save role' : 'Create role'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
