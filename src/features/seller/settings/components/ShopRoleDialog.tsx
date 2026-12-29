'use client';

import { getApiErrorMessage } from '@/shared/api/api-error';
import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

import {
  ClipboardList,
  type LucideIcon,
  MessageSquare,
  Shield,
  Shirt,
  Store,
} from 'lucide-react';

import { useShopRoleDialog } from '../hooks/use-shop-role-dialog';
import {
  groupPermissions,
  PERMISSION_LABELS,
} from '../utils/seller-permissions.util';

const GROUP_ICONS: Record<string, LucideIcon> = {
  Listings: Shirt,
  Orders: ClipboardList,
  'Shop & pickup': Store,
  'Messages & reviews': MessageSquare,
};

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
    register,
    clearNameError,
    rolePermissions,
    validationError,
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
        aria-describedby={undefined}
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
                disabled={Boolean(editingRole?.isDefault)}
                {...register('name', { onChange: clearNameError })}
                placeholder="e.g. Catalog manager"
                className="h-6 w-full bg-transparent text-base focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
            {editingRole?.isDefault && (
              <p className="text-rewear-muted text-xs">
                Default role names cannot be changed.
              </p>
            )}
            {validationError && (
              <p role="alert" className="text-destructive text-xs">
                {validationError}
              </p>
            )}
          </div>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold">Permissions</legend>
            {groupPermissions(availablePermissions).map((group) => {
              const Icon = GROUP_ICONS[group.label] ?? Shield;
              return (
                <div key={group.label} className="space-y-1">
                  <p className="text-rewear-muted inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Icon size={14} aria-hidden="true" />
                    {group.label}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {group.keys.map((permission) => (
                      <label
                        key={permission}
                        className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm"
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
                </div>
              );
            })}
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
