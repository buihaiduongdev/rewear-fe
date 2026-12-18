'use client';

import { formatIctDateTime } from '@/modules/disputes/api';
import type { ShopControllerFindAll200DataDataItem } from '@/shared/api/models';
import { Button } from '@/shared/components/ui/button';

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
    <section className="border-rewear-border overflow-hidden border bg-white">
      {isPending ? (
        <p role="status" className="text-rewear-muted p-6 text-sm">
          Loading shops…
        </p>
      ) : isError ? (
        <div role="alert" className="p-6 text-sm">
          <p>Could not load shops.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-11 font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : shops.length === 0 ? (
        <p className="text-rewear-muted p-6 text-sm">
          No matching shops found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
              <tr>
                <th className="px-4 py-3 font-semibold">Shop</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-rewear-border divide-y">
              {shops.map((shop) => (
                <tr key={shop.id} className="hover:bg-rewear-soft/40">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold">{shop.name}</p>
                    <p className="text-rewear-muted line-clamp-1 text-xs">
                      {shop.description ?? 'No shop bio'}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        shop.status === 'ACTIVE'
                          ? 'bg-rewear-accent text-rewear-text'
                          : 'bg-rewear-soft text-rewear-muted'
                      }`}
                    >
                      {shop.status}
                    </span>
                  </td>
                  <td className="text-rewear-muted px-4 py-3.5 text-xs">
                    {formatIctDateTime(shop.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectShop(shop)}
                    >
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
