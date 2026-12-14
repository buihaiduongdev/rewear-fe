import { ShippingControllerUpdatePackageBody } from '@/shared/api/zod-generated/shipping/shipping';

const PACKAGE_FIELD_NAMES = [
  'weightGrams',
  'lengthCm',
  'widthCm',
  'heightCm',
] as const;

export function parsePackageForm(form: FormData) {
  return ShippingControllerUpdatePackageBody.safeParse(
    Object.fromEntries(
      PACKAGE_FIELD_NAMES.map((name) => [name, Number(form.get(name))]),
    ),
  );
}
