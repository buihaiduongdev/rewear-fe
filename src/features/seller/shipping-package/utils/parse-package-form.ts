import { ShippingControllerUpdatePackageBody } from '@/shared/api/zod-generated/shipping/shipping';
import { z } from 'zod';

export const packageFormSchema = z
  .object({
    weightGrams: z.union([z.string(), z.number()]).transform(Number),
    lengthCm: z.union([z.string(), z.number()]).transform(Number),
    widthCm: z.union([z.string(), z.number()]).transform(Number),
    heightCm: z.union([z.string(), z.number()]).transform(Number),
  })
  .pipe(ShippingControllerUpdatePackageBody);

export type PackageFormValues = {
  weightGrams: string | number;
  lengthCm: string | number;
  widthCm: string | number;
  heightCm: string | number;
};
