'use client';

import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

import {
  ProductFilterForm,
  type ProductFilterValues,
} from './ProductFilterForm';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  categories: Array<{ id: string; name: string }>;
  provinces?: Array<{ id: number; name: string }>;
  currentFilters: ProductFilterValues;
  onApply: (filters: ProductFilterValues) => void;
};

export function ProductFilterModal({
  isOpen,
  onClose,
  categories,
  provinces = [],
  currentFilters,
  onApply,
}: Props) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="border-rewear-border bg-rewear-surface max-h-[90dvh] max-w-[520px] overflow-y-auto rounded-none border p-6 shadow-2xl sm:max-w-[520px] md:p-8"
      >
        {isOpen && (
          <ProductFilterForm
            categories={categories}
            provinces={provinces}
            currentFilters={currentFilters}
            onApply={onApply}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
