'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { WorkspaceOrdersView } from '@/modules/orders/components/WorkspaceOrdersView';

import { useAdminOrders } from '../hooks/use-admin-orders';

export function AdminOrdersPage() {
  const {
    statusFilter,
    handleFilterChange,
    search,
    handleSearchChange,
    paymentFilter,
    setPaymentFilter,
    sortBy,
    setSortBy,
    limit,
    handleLimitChange,
    offset,
    setOffset,
    hasNext,
    hasClientFilter,
    isTruncated,
    expandedId,
    setExpandedId,
    nowMs,
    items,
    ordersQuery,
  } = useAdminOrders();

  return (
    <AdminWorkspaceLayout activeNav="orders" title="Orders">
      <WorkspaceOrdersView
        searchId="admin-order-search"
        showShop
        items={items}
        isLoading={ordersQuery.isPending}
        isError={ordersQuery.isError}
        onRetry={() => void ordersQuery.refetch()}
        statusFilter={statusFilter}
        onStatusFilterChange={handleFilterChange}
        search={search}
        onSearchChange={handleSearchChange}
        paymentFilter={paymentFilter}
        onPaymentFilterChange={setPaymentFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        expandedId={expandedId}
        onExpandedIdChange={setExpandedId}
        nowMs={nowMs}
        isTruncated={isTruncated}
        pagination={
          !hasClientFilter &&
          !ordersQuery.isError &&
          (offset > 0 || items.length > 0)
            ? {
                page: Math.floor(offset / limit) + 1,
                limit,
                hasNext,
                isFetching: ordersQuery.isFetching,
                onPageChange: (nextPage) => setOffset((nextPage - 1) * limit),
                onLimitChange: handleLimitChange,
              }
            : undefined
        }
      />
    </AdminWorkspaceLayout>
  );
}
