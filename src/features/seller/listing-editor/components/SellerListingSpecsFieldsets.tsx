'use client';

import type { UseFormRegister } from 'react-hook-form';

import {
  type ListingFormValues,
  listingMeasurementFields,
} from '../utils/listing-form';

const SHIPPING_PACKAGE_FIELDS = [
  { name: 'weightGrams', label: 'Weight (g)' },
  { name: 'lengthCm', label: 'length (cm)' },
  { name: 'widthCm', label: 'width (cm)' },
  { name: 'heightCm', label: 'height (cm)' },
] as const;

export function SellerListingSpecsFieldsets({
  register,
  isLocked,
  fieldClassName,
}: {
  register: UseFormRegister<ListingFormValues>;
  isLocked: boolean;
  fieldClassName: string;
}) {
  return (
    <>
      <fieldset className="border-rewear-border bg-rewear-surface space-y-4 rounded-[8px] border p-6">
        <legend className="text-rewear-text px-1 text-lg font-semibold">
          Measurements (cm)
        </legend>
        <p className="text-rewear-muted text-xs">
          Lay the garment flat to measure accurately. Required measurements
          depend on the selected category.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {listingMeasurementFields.map((name) => (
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
                {...register(name)}
                className={`${fieldClassName} font-mono tabular-nums`}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="border-rewear-border bg-rewear-surface space-y-4 rounded-[8px] border p-6">
        <legend className="text-rewear-text px-1 text-lg font-semibold">
          Shipping package
        </legend>
        <p className="text-rewear-muted text-xs">
          Provide weight and parcel dimensions for accurate GHN shipping quotes
          at checkout.
        </p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SHIPPING_PACKAGE_FIELDS.map(({ name, label }) => (
            <label
              key={name}
              className="text-rewear-text block text-sm font-semibold capitalize"
            >
              {label}
              <input
                type="number"
                min="1"
                step="1"
                disabled={isLocked}
                {...register(name)}
                className={`${fieldClassName} font-mono tabular-nums`}
              />
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
