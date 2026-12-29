'use client';

import { Suspense } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { SellerListingEditorPage } from '@/features/seller/listing-editor/components/SellerListingEditorPage';
import { SellerWorkspaceLayout } from '@/features/seller/workspace/components/SellerWorkspaceLayout';
import { useShopMemberships } from '@/modules/shop/hooks/use-shop-memberships';
import { useShopRoleControllerMyPermissions } from '@/shared/api/query-generated/shop-roles/shop-roles';
import { PermissionDeniedPanel } from '@/shared/components/ui/request-state';
import { useSession } from 'next-auth/react';

export default function NewListingPage() {
  const { data: session, status } = useSession();
  const enabled = status === 'authenticated' && !session?.error;

  const memberships = useShopMemberships(enabled, session?.user.id);

  const activeShop = memberships.data?.data;
  const isOwner = activeShop?.memberRole === 'OWNER';

  const shopName = activeShop?.shop.name || 'Seller workspace';
  const shopId = activeShop?.shopId || '';
  const shopLogo =
    (activeShop?.shop as { logoUrl?: string | null } | undefined)?.logoUrl ??
    null;

  const myPermissionsQuery = useShopRoleControllerMyPermissions(shopId, {
    query: {
      enabled: Boolean(enabled && shopId && !isOwner),
      staleTime: 60_000,
    },
  });
  const permissions: string[] = isOwner
    ? []
    : ((myPermissionsQuery.data?.data as { permissions?: string[] } | undefined)
        ?.permissions ?? []);
  const permissionsPending =
    Boolean(enabled && shopId && !isOwner) && myPermissionsQuery.isPending;

  return (
    <SellerWorkspaceLayout
      activeNav="products"
      shopId={shopId}
      shopName={shopName}
      shopLogo={shopLogo}
      hiddenNavs={isOwner ? [] : ['returns', 'funds']}
    >
      {enabled && memberships.isPending ? (
        <div
          role="status"
          className="border-rewear-border bg-rewear-soft/40 flex h-64 items-center justify-center rounded-[8px] border"
        >
          <span className="text-rewear-muted text-sm">Loading shop…</span>
        </div>
      ) : enabled && memberships.isError ? (
        <div
          role="alert"
          className="border-rewear-border bg-rewear-surface flex flex-col items-start gap-3 rounded-[8px] border p-6"
        >
          <p className="text-rewear-text text-sm font-semibold">
            Could not load your shop.
          </p>
          <button
            type="button"
            onClick={() => void memberships.refetch()}
            className="border-rewear-border text-rewear-text hover:bg-rewear-soft min-h-11 rounded-[8px] border px-4 text-sm font-semibold transition"
          >
            Retry
          </button>
        </div>
      ) : (
        <Suspense
          fallback={
            <div className="flex h-64 items-center justify-center">
              <span className="text-rewear-muted text-sm">
                Loading listing editor...
              </span>
            </div>
          }
        >
          <SellerListingEditorKeyed
            shopId={shopId}
            isOwner={isOwner}
            permissions={permissions}
            permissionsPending={permissionsPending}
          />
        </Suspense>
      )}
    </SellerWorkspaceLayout>
  );
}

function SellerListingEditorKeyed({
  shopId,
  isOwner,
  permissions,
  permissionsPending,
}: {
  shopId: string;
  isOwner: boolean;
  permissions: string[];
  permissionsPending: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingId = searchParams.get('id');
  const isEditing = Boolean(listingId);
  const requiredPerm = isEditing ? 'product.update' : 'product.create';
  const requiredLabel = isEditing
    ? 'Edit & manage listings'
    : 'Create listings';

  if (shopId && !isOwner && permissionsPending) {
    return (
      <p className="text-rewear-muted text-sm" role="status">
        Checking permissions…
      </p>
    );
  }

  if (shopId && !isOwner && !permissions.includes(requiredPerm)) {
    return (
      <PermissionDeniedPanel
        title={
          isEditing
            ? "You don't have access to edit listings"
            : "You don't have access to create listings"
        }
        description="Your current shop role does not include permission for this action. Contact the shop owner if you need access."
        permissionLabel={requiredLabel}
        actionLabel="Back to workspace"
        onAction={() => router.push('/selling')}
      />
    );
  }

  return (
    <SellerListingEditorPage
      key={listingId ?? 'new'}
      shopId={shopId}
      canSuggestAi={isOwner || permissions.includes('product.create')}
    />
  );
}
