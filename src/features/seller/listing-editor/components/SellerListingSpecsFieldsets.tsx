'use client';

import { cn } from 'cn';
import { Package, Ruler } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import {
  type ListingFormValues,
  listingMeasurementFields,
} from '../utils/listing-form';

const SHIPPING_PACKAGE_FIELDS = [
  { name: 'weightGrams', label: 'Weight (g)' },
  { name: 'lengthCm', label: 'Length (cm)' },
  { name: 'widthCm', label: 'Width (cm)' },
  { name: 'heightCm', label: 'Height (cm)' },
] as const;

const SHIPPING_PACKAGE_PRESETS = [
  {
    label: 'Top / Tee (300g)',
    weightGrams: '300',
    lengthCm: '28',
    widthCm: '22',
    heightCm: '4',
  },
  {
    label: 'Shirt / Knit (500g)',
    weightGrams: '500',
    lengthCm: '32',
    widthCm: '25',
    heightCm: '6',
  },
  {
    label: 'Jeans / Pants (650g)',
    weightGrams: '650',
    lengthCm: '35',
    widthCm: '26',
    heightCm: '7',
  },
  {
    label: 'Jacket / Coat (950g)',
    weightGrams: '950',
    lengthCm: '40',
    widthCm: '30',
    heightCm: '10',
  },
] as const;

export function SellerListingSpecsFieldsets({
  register,
  errors,
  isLocked,
  fieldClassName,
  onApplyPackagePreset,
}: {
  register: UseFormRegister<ListingFormValues>;
  errors?: FieldErrors<ListingFormValues>;
  isLocked: boolean;
  fieldClassName: string;
  onApplyPackagePreset?: (preset: {
    weightGrams: string;
    lengthCm: string;
    widthCm: string;
    heightCm: string;
  }) => void;
}) {
  return (
    <>
      <fieldset className="border-rewear-border bg-rewear-surface space-y-4 rounded-[8px] border p-6">
        <legend className="text-rewear-text flex items-center gap-2 px-1 text-lg font-semibold">
          <Ruler size={18} className="text-rewear-muted" aria-hidden="true" />
          Measurements (cm)
        </legend>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {listingMeasurementFields.map((name) => {
            const fieldError = errors?.[name]?.message;
            return (
              <label
                className="text-rewear-text block text-sm font-semibold capitalize"
                key={name}
              >
                {name}
                <input
                  type="number"
                  min="0.1"
                  max="500"
                  step="0.1"
                  disabled={isLocked}
                  aria-invalid={Boolean(fieldError)}
                  {...register(name)}
                  className={cn(
                    fieldClassName,
                    'tabular-nums',
                    fieldError && 'border-destructive focus:border-destructive',
                  )}
                />
                {fieldError && (
                  <span
                    role="alert"
                    className="text-destructive mt-1 block text-xs font-medium normal-case"
                  >
                    {fieldError}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="border-rewear-border bg-rewear-surface space-y-4 rounded-[8px] border p-6">
        <legend className="text-rewear-text flex items-center gap-2 px-1 text-lg font-semibold">
          <Package size={18} className="text-rewear-muted" aria-hidden="true" />
          Shipping package
        </legend>
        {onApplyPackagePreset && (
          <div className="flex flex-wrap gap-2">
            {SHIPPING_PACKAGE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={isLocked}
                onClick={() => onApplyPackagePreset(preset)}
                className="border-rewear-border hover:bg-rewear-soft min-h-9 cursor-pointer rounded-[8px] border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SHIPPING_PACKAGE_FIELDS.map(({ name, label }) => {
            const fieldError = errors?.[name]?.message;
            return (
              <label
                key={name}
                className="text-rewear-text block text-sm font-semibold"
              >
                {label}
                <input
                  type="number"
                  min="1"
                  step="1"
                  disabled={isLocked}
                  aria-invalid={Boolean(fieldError)}
                  {...register(name)}
                  className={cn(
                    fieldClassName,
                    'tabular-nums',
                    fieldError && 'border-destructive focus:border-destructive',
                  )}
                />
                {fieldError && (
                  <span
                    role="alert"
                    className="text-destructive mt-1 block text-xs font-medium"
                  >
                    {fieldError}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
    </>
  );
}
