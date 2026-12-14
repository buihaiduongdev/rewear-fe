import {
  type ListingFormValues,
  listingMeasurementFields,
} from './listing-form';

export type SuggestDescriptionInput = {
  title: string;
  categoryName?: string;
  brand?: string;
  condition?: 'PRISTINE' | 'EXCELLENT' | 'GOOD' | 'FAIR';
  size?: string;
  color?: string;
  measurements?: Record<string, number>;
  repairs?: string;
  defects?: string[];
  notes?: string;
};

export function buildSuggestDescriptionPayload({
  values,
  notes,
  categories,
  defects,
}: {
  values: ListingFormValues;
  notes: string;
  categories?: Array<{ id: string; name: string }>;
  defects?: Array<{ description: string }>;
}): SuggestDescriptionInput | null {
  const readText = (key: keyof ListingFormValues) => values[key].trim();

  const title = readText('title');
  if (!title) return null;

  const categoryId = readText('categoryId');
  const categoryName = categories?.find((cat) => cat.id === categoryId)?.name;
  const condition = readText('condition') as
    | SuggestDescriptionInput['condition']
    | '';
  const brand = readText('brand');
  const size = readText('size');
  const color = readText('color');
  const repairs = readText('repairs');
  const trimmedNotes = notes.trim();

  const measurements: Record<string, number> = {};
  for (const field of listingMeasurementFields) {
    const raw = readText(field);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed) && parsed > 0) {
      measurements[field] = parsed;
    }
  }

  const existingDefects = (defects ?? [])
    .map((defect) => defect.description.trim())
    .filter(Boolean);

  return {
    title,
    ...(categoryName ? { categoryName } : {}),
    ...(brand ? { brand } : {}),
    ...(condition ? { condition } : {}),
    ...(size ? { size } : {}),
    ...(color ? { color } : {}),
    ...(Object.keys(measurements).length > 0 ? { measurements } : {}),
    ...(repairs ? { repairs } : {}),
    ...(existingDefects.length > 0 ? { defects: existingDefects } : {}),
    ...(trimmedNotes ? { notes: trimmedNotes } : {}),
  };
}
