import { z } from 'zod';

export const shopProfileSchema = z.object({
  name: z
    .string()
    .max(100, 'Shop name must be 100 characters or less.')
    .transform((v) => v.trim())
    .refine((v) => v.length > 0, { message: 'Shop name is required.' }),
  description: z
    .string()
    .max(1000, 'Description must be 1000 characters or less.')
    .transform((v) => v.trim()),
});

export type ShopProfileFormValues = z.input<typeof shopProfileSchema>;
