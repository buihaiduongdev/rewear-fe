'use client';

import { useEffect, useRef, useState } from 'react';

import { useProvinces } from '@/modules/address/hooks/use-administrative-divisions';
import { getPublicShopListItems } from '@/modules/shop/api/public-shop-list';
import { useDebounce } from '@/shared/hooks';
import { PRODUCT_CONDITION_LABELS } from '@/shared/utils/product';

import { useHomeCatalog } from './use-home-catalog';

export const SORT_OPTIONS = [
  { label: 'Newest', value: '' },
  { label: 'Price: Low to high', value: 'price:ASC' },
  { label: 'Price: High to low', value: 'price:DESC' },
];

type ActiveFilterChip = {
  key: string;
  label: string;
  ariaLabel: string;
  onRemove: () => void;
};

function formatPriceFilterLabel(minPrice?: string, maxPrice?: string) {
  if (minPrice && maxPrice) {
    return `${Number(minPrice).toLocaleString('vi-VN')}₫ – ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
  }
  if (minPrice) return `From ${Number(minPrice).toLocaleString('vi-VN')}₫`;
  return `Up to ${Number(maxPrice).toLocaleString('vi-VN')}₫`;
}

export function useProductsPage() {
  const {
    search,
    categoryId,
    shopId,
    provinceId,
    size,
    condition,
    minPrice,
    maxPrice,
    sortBy,
    page,
    limit,
    categories,
    shops,
    products,
    updateFilters,
  } = useHomeCatalog(true);

  const provinces = useProvinces({ skipErrorToast: true });

  const [prevSearch, setPrevSearch] = useState(search);
  const [localSearch, setLocalSearch] = useState(search);
  const debouncedSearch = useDebounce(localSearch.trim(), 350);
  const isInitialMount = useRef(true);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  if (prevSearch !== search) {
    setPrevSearch(search);
    setLocalSearch(search);
  }

  // Auto-update filter when user pauses typing
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const current = (search ?? '').trim();
    if (debouncedSearch !== current) {
      updateFilters({ search: debouncedSearch || undefined });
    }
  }, [debouncedSearch, search, updateFilters]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const items = products.data?.data.data ?? [];
  const meta = products.data?.data.meta;
  const activeShop = getPublicShopListItems(shops.data?.data).find(
    ({ id }) => id === shopId,
  );
  const activeCategory = categories.data?.data.find(
    ({ id }) => id === categoryId,
  );
  const activeProvince = provinces.data?.data.find(
    ({ id }) => String(id) === provinceId,
  );

  const activeFilterCount = [
    categoryId,
    shopId,
    provinceId,
    size,
    condition,
    minPrice || maxPrice,
  ].filter(Boolean).length;
  const hasFilters = Boolean(search || sortBy || activeFilterCount > 0);

  const activeChips: ActiveFilterChip[] = [
    search && {
      key: 'search',
      label: `Search: “${search}”`,
      ariaLabel: 'Remove search filter',
      onRemove: () => {
        setLocalSearch('');
        updateFilters({ search: undefined });
      },
    },
    activeCategory && {
      key: 'category',
      label: `Category: ${activeCategory.name}`,
      ariaLabel: 'Remove category filter',
      onRemove: () => updateFilters({ categoryId: undefined }),
    },
    size && {
      key: 'size',
      label: `Size: ${size}`,
      ariaLabel: 'Remove size filter',
      onRemove: () => updateFilters({ size: undefined }),
    },
    condition && {
      key: 'condition',
      label: `Condition: ${PRODUCT_CONDITION_LABELS[condition as keyof typeof PRODUCT_CONDITION_LABELS] ?? condition}`,
      ariaLabel: 'Remove condition filter',
      onRemove: () => updateFilters({ condition: undefined }),
    },
    (minPrice || maxPrice) && {
      key: 'price',
      label: `Price: ${formatPriceFilterLabel(minPrice, maxPrice)}`,
      ariaLabel: 'Remove price filter',
      onRemove: () =>
        updateFilters({ minPrice: undefined, maxPrice: undefined }),
    },
    activeShop && {
      key: 'shop',
      label: `Shop: ${activeShop.name}`,
      ariaLabel: 'Remove shop filter',
      onRemove: () => updateFilters({ shopId: undefined }),
    },
    provinceId && {
      key: 'region',
      label: `Region: ${activeProvince?.name ?? `#${provinceId}`}`,
      ariaLabel: 'Remove region filter',
      onRemove: () => updateFilters({ provinceId: undefined }),
    },
  ].filter(Boolean) as ActiveFilterChip[];

  const sortLabel =
    SORT_OPTIONS.find((opt) => opt.value === (sortBy || ''))?.label ?? 'Newest';

  return {
    search,
    categoryId,
    shopId,
    provinceId,
    size,
    condition,
    minPrice,
    maxPrice,
    sortBy,
    page,
    limit,
    categories,
    shops,
    provinces,
    products,
    updateFilters,
    localSearch,
    setLocalSearch,
    isFilterModalOpen,
    setIsFilterModalOpen,
    isSortOpen,
    setIsSortOpen,
    sortRef,
    items,
    meta,
    activeChips,
    hasFilters,
    activeFilterCount,
    sortLabel,
  };
}
