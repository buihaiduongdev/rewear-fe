'use client';

import { UnderlineTabs } from '@/shared/components/marketplace/UnderlineTabs';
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

        <Button onClick={handleOpenCreate} size="lg">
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

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          aria-label="Search categories"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or slug"
        />
      </div>

      {feedback && (
        <div
          role="status"
          className="border-rewear-text bg-rewear-accent/25 text-rewear-text flex items-center gap-2 rounded-[8px] border p-3.5 text-sm font-semibold"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {toggleError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[8px] border border-red-200 bg-red-50 p-3.5 text-sm text-[#BA1A1A]"
        >
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* Categories Table */}
      <div className="border-rewear-border overflow-hidden border bg-white">
        {categoriesQuery.isPending ? (
          <div
            role="status"
            className="text-rewear-muted py-16 text-center text-sm"
          >
            Loading categories…
          </div>
        ) : categoriesQuery.isError ? (
          <div role="alert" className="space-y-3 py-16 text-center text-sm">
            <p className="text-[#BA1A1A]">Could not load categories.</p>
            <button
              type="button"
              onClick={() => void categoriesQuery.refetch()}
              className="border-rewear-border text-rewear-text hover:bg-rewear-soft min-h-11 cursor-pointer rounded-[8px] border px-4 font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Slug</th>
                  <th className="px-4 py-3 font-semibold">
                    Required measurements
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="hover:bg-rewear-soft/40 transition"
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
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEdit(category)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={updateMutation.isPending}
                          onClick={() => void handleToggleActive(category)}
                        >
                          {category.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCategories.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-rewear-muted py-14 text-center text-sm"
                    >
                      {categories.length === 0
                        ? 'No categories created yet.'
                        : 'No categories match the current filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminCategoryModal
        open={modalOpen}
        category={editingCategory}
        onClose={handleCloseModal}
        onSaved={refreshCategories}
      />
    </div>
  );
}
