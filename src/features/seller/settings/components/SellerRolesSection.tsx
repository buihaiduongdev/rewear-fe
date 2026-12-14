'use client';

import { useState } from 'react';

import type { ShopRoleControllerList200DataItem } from '@/shared/api/models';
import { useShopRoleControllerPermissions } from '@/shared/api/query-generated/shop-roles/shop-roles';
import { Badge } from '@/shared/components/ui/badge';
import { Plus, Shield } from 'lucide-react';

import {
  FALLBACK_PERMISSIONS,
  PERMISSION_LABELS,
} from '../utils/seller-permissions.util';
import { ShopRoleDialog } from './ShopRoleDialog';

export function SellerRolesSection({
  shopId,
  roles,
  isPending,
  isError,
}: {
  shopId: string;
  roles: ShopRoleControllerList200DataItem[];
  isPending: boolean;
  isError: boolean;
}) {
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] =
    useState<ShopRoleControllerList200DataItem | null>(null);

  const permissionsQuery = useShopRoleControllerPermissions(shopId, {
    query: { enabled: Boolean(shopId), meta: { skipErrorToast: true } },
  });

  const availablePermissions =
    permissionsQuery.data?.data && permissionsQuery.data.data.length > 0
      ? permissionsQuery.data.data
      : FALLBACK_PERMISSIONS;

  return (
    <section
      aria-labelledby="shop-roles-heading"
      className="border-rewear-border space-y-5 border bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 id="shop-roles-heading" className="text-lg font-semibold">
            Roles &amp; permissions
          </h3>
          <p className="text-rewear-muted mt-1 text-sm">
            Define what staff roles can view or update inside your seller
            workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingRole(null);
            setRoleModalOpen(true);
          }}
          className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 cursor-pointer items-center gap-2 border px-4 text-sm font-semibold transition"
        >
          <Plus size={16} aria-hidden="true" />
          New role
        </button>
      </div>

      {isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading roles…
        </p>
      ) : isError ? (
        <p role="alert" className="text-rewear-muted text-sm">
          Could not load shop roles.
        </p>
      ) : roles.length === 0 ? (
        <p className="text-rewear-muted text-sm">
          No custom roles defined yet.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((role) => (
            <div
              key={role.id}
              className="border-rewear-border flex flex-col justify-between gap-4 border p-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Shield size={15} aria-hidden="true" />
                    <h4 className="font-semibold">{role.name}</h4>
                  </div>
                  {role.isDefault && <Badge variant="secondary">Default</Badge>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.length > 0 ? (
                    role.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="bg-rewear-soft px-2 py-0.5 text-xs"
                      >
                        {PERMISSION_LABELS[perm] ?? perm}
                      </span>
                    ))
                  ) : (
                    <span className="text-rewear-muted text-xs">
                      No permissions assigned
                    </span>
                  )}
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingRole(role);
                    setRoleModalOpen(true);
                  }}
                  className="min-h-11 cursor-pointer text-sm font-semibold underline underline-offset-4"
                >
                  Edit permissions
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {roleModalOpen && (
        <ShopRoleDialog
          shopId={shopId}
          editingRole={editingRole}
          availablePermissions={availablePermissions}
          onClose={() => {
            setRoleModalOpen(false);
            setEditingRole(null);
          }}
        />
      )}
    </section>
  );
}
