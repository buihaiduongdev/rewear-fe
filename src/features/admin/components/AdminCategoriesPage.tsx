'use client';

import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
import { WorkspaceTableShell } from '@/shared/components/marketplace/WorkspaceTableShell';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { SearchInput } from '@/shared/components/ui/search-input';
import { AlertTriangle, CheckCircle2, Plus } from 'lucide-react';

import { useAdminCategories } from '../hooks/use-admin-categories';
import { AdminCategoryModal } from './AdminCategoryModal';

const CATEGORY_STATUS_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'INACTIVE', label: 'Inactive' },
] as const;

export function AdminCategoriesPage() {
  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    modalOpen,
    editingCategory,
    feedback,
    toggleError,
    categoriesQuery,
    updateMutation,
    categories,
    filteredCategories,
    refreshCategories,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseModal,
    handleToggleActive,
  } = useAdminCategories();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
          Categories
        </h1>

        <Button
          onClick={handleOpenCreate}
          className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 h-11 rounded-none px-5 text-sm font-semibold"
        >
          <Plus size={16} aria-hidden="true" />
          Add category
        </Button>
      </div>

      <UnderlineTabs
        ariaLabel="Filter categories by status"
        tabs={CATEGORY_STATUS_TABS}
        activeTab={statusFilter}
        onChange={setStatusFilter}
      />

      {feedback && (
        <div
          role="status"
          className="border-rewear-text bg-rewear-accent/25 text-rewear-text flex items-center gap-2 border p-3.5 text-sm font-semibold"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {toggleError && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-red-200 bg-red-50 p-3.5 text-sm text-[#BA1A1A]"
        >
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* Categories Table */}
      <WorkspaceTableShell
        toolbar={
          <SearchInput
            aria-label="Search categories"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or slug"
          />
        }
        headers={[
          'Name',
          'Slug',
          'Required measurements',
          'Status',
          { label: 'Actions', className: 'text-right' },
        ]}
        isLoading={categoriesQuery.isPending}
        loadingText="Loading categories…"
        error={categoriesQuery.isError ? 'Could not load categories.' : null}
        onRetry={() => void categoriesQuery.refetch()}
        isEmpty={filteredCategories.length === 0}
        emptyText={
          categories.length === 0
            ? 'No categories created yet.'
            : 'No categories match the current filter.'
        }
      >
        {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    onClick={() => handleOpenEdit(category)}
                    className="hover:bg-rewear-soft/40 cursor-pointer transition"
                  >
                    <td className="text-rewear-text px-4 py-3.5 font-semibold">
                      {category.name}
                    </td>
                    <td className="text-rewear-muted px-4 py-3.5 text-xs">
                      {category.slug}
                    </td>
                    <td className="text-rewear-muted px-4 py-3.5 text-xs capitalize">
                      {category.requiredMeasurements.length > 0
                        ? category.requiredMeasurements.join(', ')
                        : 'None'}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={category.isActive ? 'success' : 'secondary'}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => handleOpenEdit(category)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={updateMutation.isPending}
                          onClick={() => void handleToggleActive(category)}
                          className={
                            category.isActive
                              ? 'text-rewear-muted hover:text-destructive'
                              : ''
                          }
                        >
                          {category.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
      </WorkspaceTableShell>

      <AdminCategoryModal
        open={modalOpen}
        category={editingCategory}
        onClose={handleCloseModal}
        onSaved={refreshCategories}
      />
    </div>
  );
}
