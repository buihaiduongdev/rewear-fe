'use client';

import { formatIctDateTime } from '@/modules/disputes/api';
import type { ShopControllerFindAll200DataDataItem } from '@/shared/api/models';
import { ShopAvatar } from '@/shared/components/marketplace/ShopAvatar';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';

const SHOP_STATUS_VARIANTS: Record<
  string,
  'success' | 'destructive' | 'secondary'
> = {
  ACTIVE: 'success',
  SUSPENDED: 'destructive',
};

const SHOP_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  INACTIVE: 'Inactive',
};

export function AdminShopsTable({
  shops,
  isPending,
  isError,
  onRetry,
  onSelectShop,
}: {
  shops: ShopControllerFindAll200DataDataItem[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectShop: (shop: ShopControllerFindAll200DataDataItem) => void;
}) {
  return (
    <WorkspaceTableShell
      headers={[
        'Shop',
        'Status',
        'Created',
        { label: 'Action', className: 'text-right' },
      ]}
      isLoading={isPending}
      loadingText="Loading shops…"
      error={isError ? 'Could not load shops.' : null}
      onRetry={onRetry}
      isEmpty={shops.length === 0}
      emptyText="No matching shops found."
    >
      {shops.map((shop) => (
                <tr
                  key={shop.id}
                  onClick={() => onSelectShop(shop)}
                  className="hover:bg-rewear-soft/40 cursor-pointer transition"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <ShopAvatar
                        name={shop.name}
                        logoUrl={shop.logoUrl}
                        size="sm"
                        className="border-rewear-border shrink-0 border"
                      />
                      <span className="font-semibold">{shop.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        SHOP_STATUS_VARIANTS[shop.status] ?? 'secondary'
                      }
                    >
                      {SHOP_STATUS_LABELS[shop.status] ?? shop.status}
                    </Badge>
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 text-xs">
                    {formatIctDateTime(shop.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectShop(shop)}
                      className="text-rewear-text hover:text-rewear-muted cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
    </WorkspaceTableShell>
  );
}
