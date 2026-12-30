import type {
  ProductControllerFindManaged200Data,
  ProductControllerUpdateBody,
} from '@/shared/api/models';
import { z } from 'zod';

export const listingMeasurementFields = [
  'chest',
  'waist',
  'hip',
  'length',
  'shoulder',
  'sleeve',
  'inseam',
] as const;

const SHIPPING_PACKAGE_FIELDS = [
  'weightGrams',
  'lengthCm',
  'widthCm',
  'heightCm',
] as const;

export const listingEditorSchema = z
  .object({
    title: z.string(),
    categoryId: z.string().trim().min(1, 'Select a category before saving.'),
    condition: z.string(),
    size: z.string(),
    brand: z.string(),
    color: z.string(),
    repairs: z.string(),
    description: z.string(),
    price: z.string(),
    chest: z.string(),
    waist: z.string(),
    hip: z.string(),
    length: z.string(),
    shoulder: z.string(),
    sleeve: z.string(),
    inseam: z.string(),
    weightGrams: z.string(),
    lengthCm: z.string(),
    widthCm: z.string(),
    heightCm: z.string(),
  })
  .superRefine((data, ctx) => {
    const supplied = SHIPPING_PACKAGE_FIELDS.filter(
      (field) => data[field].trim() !== '',
    );
    if (
      supplied.length > 0 &&
      supplied.length !== SHIPPING_PACKAGE_FIELDS.length
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['weightGrams'],
        message: 'Enter all package dimensions and weight.',
      });
    }
  });

export type ListingFormValues = z.input<typeof listingEditorSchema>;

export function buildListingSubmitSchema(
  requiredMeasurements: readonly string[] = [],
  categoryName?: string,
) {
  return listingEditorSchema.superRefine((data, ctx) => {
    if (!data.title.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['title'],
        message: 'Enter a title.',
      });
    }
    if (!data.condition.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['condition'],
        message: 'Select a condition.',
      });
    }
    if (!data.description.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['description'],
        message: 'Enter a description.',
      });
    }
    if (!data.size.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['size'],
        message: 'Enter a size.',
      });
    }
    if (!data.brand.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['brand'],
        message: 'Enter a brand (or "No brand").',
      });
    }
    if (!data.color.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['color'],
        message: 'Enter a color.',
      });
    }
    const price = Number(data.price.trim());
    if (!data.price.trim() || !Number.isInteger(price) || price <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['price'],
        message: 'Enter a valid price greater than 0.',
      });
    }
    for (const key of requiredMeasurements) {
      const raw = data[key as keyof ListingFormValues];
      const num = Number(raw?.trim());
      if (!raw?.trim() || Number.isNaN(num) || num <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `Required for ${categoryName ?? 'this category'}.`,
        });
      }
    }
  });
}

function numStr(value?: number | null) {
  return value === undefined || value === null ? '' : String(value);
}

function mapFields<K extends string>(
  fields: readonly K[],
  source?: Partial<Record<K, number | null>>,
): Record<K, string> {
  return Object.fromEntries(
    fields.map((field) => [field, numStr(source?.[field])]),
  ) as Record<K, string>;
}

export function toListingFormValues(
  current?: ProductControllerFindManaged200Data,
): ListingFormValues {
  const textFields = [
    'title',
    'categoryId',
    'condition',
    'size',
    'brand',
    'color',
    'repairs',
    'description',
  ] as const;
  const texts = Object.fromEntries(
    textFields.map((field) => [field, current?.[field] ?? '']),
  ) as Record<(typeof textFields)[number], string>;

  return {
    ...texts,
    price: numStr(current?.price),
    ...mapFields(listingMeasurementFields, current?.measurements),
    ...mapFields(
      SHIPPING_PACKAGE_FIELDS,
      current?.shippingPackage ?? undefined,
    ),
  };
}

export function toListingBody(
  values: ListingFormValues,
): ProductControllerUpdateBody & { categoryId: string } {
  const text = (key: keyof ListingFormValues) => values[key].trim();
  const number = (key: keyof ListingFormValues) =>
    text(key) ? Number(text(key)) : null;

  const measurements = Object.fromEntries(
    listingMeasurementFields.flatMap((field) =>
      number(field) === null ? [] : [[field, number(field)]],
    ),
  );

  const hasPackage = SHIPPING_PACKAGE_FIELDS.every(
    (field) => number(field) !== null,
  );

  return {
    title: text('title') || null,
    description: text('description') || null,
    categoryId: text('categoryId'),
    condition: (text('condition') ||
      null) as ProductControllerUpdateBody['condition'],
    size: text('size') || null,
    brand: text('brand') || null,
    color: text('color') || null,
    price: number('price'),
    measurements,
    ...(hasPackage
      ? {
          shippingPackage: {
            weightGrams: number('weightGrams')!,
            lengthCm: number('lengthCm')!,
            widthCm: number('widthCm')!,
            heightCm: number('heightCm')!,
          },
        }
      : {}),
    repairs: text('repairs') || null,
  };
}
