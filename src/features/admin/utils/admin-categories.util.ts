import type { CategoryControllerFindAll200DataItem } from '@/shared/api/models';

export type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

export function filterCategories(
  categories: CategoryControllerFindAll200DataItem[],
  search: string,
  statusFilter: ActiveFilter,
): CategoryControllerFindAll200DataItem[] {
  const keyword = search.trim().toLowerCase();
  return categories.filter((category) => {
    const matchesKeyword =
      !keyword ||
      category.name.toLowerCase().includes(keyword) ||
      category.slug.toLowerCase().includes(keyword);
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && category.isActive) ||
      (statusFilter === 'INACTIVE' && !category.isActive);
    return matchesKeyword && matchesStatus;
  });
}

export function toSlugPreview(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
