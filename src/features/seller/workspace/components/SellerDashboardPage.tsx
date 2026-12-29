'use client';

import Image from 'next/image';
import Link from 'next/link';

import { MessageWorkspace } from '@/modules/chat/components/MessageWorkspace';
import { PermissionDeniedPanel } from '@/shared/components/ui/request-state';
import { isAxiosError } from 'axios';
import { Store } from 'lucide-react';

import { SellerAnalyticsSection } from '../../analytics/components/SellerAnalyticsSection';
import { SellerFundsSection } from '../../funds/components/SellerFundsSection';
import { SellerProductsPage } from '../../listing-editor/components/SellerProductsPage';
import { SellerOrdersSection } from '../../orders/components/SellerOrdersSection';
import { SellerReturnsSection } from '../../returns/components/SellerReturnsSection';
import { SellerReviewsSection } from '../../reviews/components/SellerReviewsSection';
import { SellerSettingsSection } from '../../settings/components/SellerSettingsSection';
import { useSellerDashboard } from '../hooks/use-seller-dashboard';
import {
  getSellerTabPermissionLabel,
  SELLER_TAB_PERMISSIONS,
} from '../utils/seller-permissions.util';
import type { SellerNavKey } from '../types';
import { SellerOverviewSection } from './SellerOverviewSection';
import { SellerWorkspaceLayout } from './SellerWorkspaceLayout';

export function SellerDashboardPage() {
  const {
    enabled,
    memberships,
    activeShop,
    isOwner,
    shopName,
    shopDescription,
    shopId,
    shopLogo,
    accountSubtitle,
    permissions,
    permissionsPending,
    canAccessTab,
    myProductsQuery,
    sellerProducts,
    activeTab,
    setActiveTab,
    productsPage,
    setProductsPage,
    productsLimit,
    setProductsLimit,
    orderFilter,
    setOrderFilter,
    selectedOrderId,
    setSelectedOrderId,
    productSearch,
    setProductSearch,
    productStatus,
    setProductStatus,
    pendingProductId,
    onProductAction,
  } = useSellerDashboard();
  const productAccessDenied =
    isAxiosError(myProductsQuery.error) &&
    myProductsQuery.error.response?.status === 403;
  const lockedNavs: Partial<Record<SellerNavKey, boolean>> = permissionsPending
    ? {}
    : {
        overview: !canAccessTab('orders') && !canAccessTab('funds'),
        ...Object.fromEntries(
          (Object.keys(SELLER_TAB_PERMISSIONS) as SellerNavKey[]).map((key) => [
            key,
            !canAccessTab(key),
          ]),
        ),
      };
  const activeTabRestricted =
    activeTab !== 'overview' &&
    Boolean(SELLER_TAB_PERMISSIONS[activeTab]) &&
    !permissionsPending &&
    !canAccessTab(activeTab);

  if (enabled && memberships.isPending) {
    return (
      <p className="text-rewear-muted p-8" role="status">
        Loading shop…
      </p>
    );
  }
  if (enabled && memberships.isError) {
    return (
      <div className="p-8" role="alert">
        <p>Could not load your shop.</p>
        <button
          type="button"
          className="mt-2 underline"
          onClick={() => void memberships.refetch()}
        >
          Retry
        </button>
      </div>
    );
  }

  // Zero State: User is authenticated but has no owned shop yet
  if (enabled && !memberships.isPending && !activeShop) {
    return (
      <div className="bg-rewear-surface text-rewear-text min-h-dvh">
        <header className="mx-auto flex min-h-20 w-full max-w-[1280px] items-center justify-between gap-6 px-4 text-sm leading-5 font-semibold md:px-8">
          <Link
            href="/"
            aria-label="RE.WEAR home"
            className="flex min-h-11 items-center"
          >
            <Image
              src="/brands/rewear-wordmark.svg"
              alt="RE.WEAR"
              width={91}
              height={16}
              className="h-auto w-[60px]"
              unoptimized
            />
          </Link>
          <span className="text-rewear-muted hidden sm:block">
            Seller workspace
          </span>
          <Link href="/" className="inline-flex min-h-11 items-center">
            Back to marketplace
          </Link>
        </header>

        <main
          id="main-content"
          className="mx-auto flex w-full max-w-[640px] flex-col items-center justify-center px-4 py-20 text-center"
        >
          <div className="border-rewear-border w-full space-y-6 border p-8 md:p-12">
            <div className="bg-rewear-soft text-rewear-text mx-auto flex size-16 items-center justify-center rounded-full">
              <Store size={28} />
            </div>

            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
              Start selling on RE.WEAR
            </h1>

            <div className="pt-2">
              <Link
                href="/selling/open"
                className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 flex min-h-12 w-full items-center justify-center text-sm font-semibold transition"
              >
                Open your shop
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <SellerWorkspaceLayout
      activeNav={activeTab}
      onSelectNav={(nav) => {
        if (nav === 'orders') setOrderFilter('all');
        setActiveTab(nav);
      }}
      shopId={shopId}
      shopName={shopName}
      shopLogo={shopLogo}
      accountSubtitle={accountSubtitle}
      lockedNavs={lockedNavs}
      hiddenNavs={isOwner ? [] : ['returns', 'funds']}
    >
      {permissionsPending &&
      (activeTab === 'overview' || SELLER_TAB_PERMISSIONS[activeTab]) ? (
        <p className="text-rewear-muted" role="status">
          Checking permissions…
        </p>
      ) : activeTabRestricted ? (
        <PermissionDeniedPanel
          title="You don't have access to this section"
          description="Your current shop role does not include permission to open this area. Contact the shop owner if you need access."
          permissionLabel={getSellerTabPermissionLabel(activeTab)}
          actionLabel="Back to Overview"
          onAction={() => void setActiveTab('overview')}
        />
      ) : activeTab === 'overview' ? (
        <>
          {activeShop && activeShop.shop.status !== 'ACTIVE' && (
            <div className="border-rewear-border bg-rewear-soft/60 mb-6 flex flex-wrap items-center justify-between gap-4 border px-5 py-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold">
                  Identity verification (KYC) required
                </p>
                <p className="text-rewear-muted text-sm">
                  Complete verification to activate your shop, publish listings,
                  and withdraw funds.
                </p>
              </div>
              <Link
                href="/selling/kyc"
                className="bg-rewear-accent text-rewear-text inline-flex min-h-10 items-center px-4 text-sm font-semibold transition-opacity hover:opacity-90"
              >
                Complete KYC →
              </Link>
            </div>
          )}
          <SellerOverviewSection
            shopId={shopId}
            shopName={shopName}
            enabled={enabled}
            canViewOrders={canAccessTab('orders')}
            canViewReturns={canAccessTab('returns')}
            canViewFunds={canAccessTab('funds')}
            onNavigate={(tab, nextFilter, orderId) => {
              if (nextFilter) setOrderFilter(nextFilter);
              setSelectedOrderId(orderId ?? '');
              setActiveTab(tab);
            }}
          />
        </>
      ) : activeTab === 'analytics' ? (
        <SellerAnalyticsSection shopId={shopId} enabled={enabled} />
      ) : activeTab === 'products' ? (
        !shopId ? (
          <p role="alert">No shop is available for product management.</p>
        ) : myProductsQuery.isPending ? (
          <p className="text-rewear-muted" role="status">
            Loading products…
          </p>
        ) : myProductsQuery.isError ? (
          productAccessDenied ? (
            <PermissionDeniedPanel
              title="You don't have access to products"
              description="Ask the shop owner to grant the product view permission to manage listings."
              permissionLabel={getSellerTabPermissionLabel('products')}
              actionLabel="Back to Overview"
              onAction={() => void setActiveTab('overview')}
            />
          ) : (
            <div role="alert">
              <p>Could not load products.</p>
              <button
                type="button"
                className="mt-2 underline"
                onClick={() => void myProductsQuery.refetch()}
              >
                Retry
              </button>
            </div>
          )
        ) : (
          <SellerProductsPage
            products={sellerProducts}
            page={productsPage}
            totalPages={myProductsQuery.data?.data.meta.totalPages}
            limit={productsLimit}
            hasNext={!!myProductsQuery.data?.data.links.next}
            onPageChange={(nextPage) => void setProductsPage(nextPage)}
            onLimitChange={setProductsLimit}
            searchTerm={productSearch}
            onSearchTermChange={(value) => void setProductSearch(value || null)}
            statusFilter={productStatus}
            onStatusFilterChange={(value) => void setProductStatus(value)}
            pendingProductId={pendingProductId}
            onProductAction={onProductAction}
          />
        )
      ) : activeTab === 'orders' ? (
        <SellerOrdersSection
          key={`${shopId}-${orderFilter}-${selectedOrderId}`}
          shopId={shopId}
          enabled={enabled}
          canManage={
            isOwner ||
            (!permissionsPending && permissions.includes('order.update'))
          }
          initialFilter={orderFilter}
          initialOrderId={selectedOrderId}
        />
      ) : activeTab === 'returns' ? (
        <SellerReturnsSection shopId={shopId} enabled={enabled} />
      ) : activeTab === 'funds' ? (
        <SellerFundsSection key={shopId} shopId={shopId} enabled={enabled} />
      ) : activeTab === 'reviews' ? (
        <SellerReviewsSection
          shopId={shopId}
          enabled={enabled}
          canReply={
            isOwner ||
            (!permissionsPending && permissions.includes('rating.reply'))
          }
        />
      ) : activeTab === 'messages' ? (
        <div className="flex h-[calc(100dvh-11rem)] min-h-[520px] flex-col">
          <MessageWorkspace side="SHOP" shopId={shopId} />
        </div>
      ) : activeTab === 'settings' ? (
        <SellerSettingsSection
          key={shopId}
          shopId={shopId}
          initialName={shopName}
          initialDescription={shopDescription}
          shopLogo={shopLogo}
          isOwner={isOwner}
        />
      ) : (
        <section>
          <h2 className="text-2xl font-semibold capitalize">{activeTab}</h2>
          <p className="text-rewear-muted mt-3">
            This section is not available yet.
          </p>
        </section>
      )}
    </SellerWorkspaceLayout>
  );
}
