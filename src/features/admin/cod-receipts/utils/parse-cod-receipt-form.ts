import { isImageUploadFile } from '@/shared/api/media-upload';
import type { CodControllerRecordReceiptBody as CodReceiptInput } from '@/shared/api/models';
import { z } from 'zod';

const WHOLE_DIGITS_MSG =
  'Enter cash and carrier fees in whole VND using digits only. Enter 0 if there was no fee.';

export function createCodReceiptFormSchema(remaining: number) {
  return z
    .object({
      cashAmount: z.string().trim(),
      feeDeducted: z.string().trim(),
      bankReference: z
        .string()
        .trim()
        .min(1, 'Enter the bank reference.')
        .max(200, 'Bank reference must be 200 characters or less.'),
      evidence: z
        .string()
        .trim()
        .min(1, 'Enter the receipt evidence.')
        .max(2000, 'Evidence must be 2000 characters or less.'),
      evidenceImage: z.custom<File | undefined>().optional(),
    })
    .superRefine((data, ctx) => {
      if (!/^\d+$/.test(data.cashAmount) || !/^\d+$/.test(data.feeDeducted)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cashAmount'],
          message: WHOLE_DIGITS_MSG,
        });
        return;
      }

      const cash = Number(data.cashAmount);
      const fee = Number(data.feeDeducted);
      if (cash <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cashAmount'],
          message: 'Cash received must be greater than 0.',
        });
        return;
      }

      if (cash + fee > remaining) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cashAmount'],
          message:
            'Cash and carrier fee together cannot exceed the remaining balance.',
        });
        return;
      }

      if (data.evidenceImage && !isImageUploadFile(data.evidenceImage)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['evidenceImage'],
          message:
            'Choose a JPG, PNG, WebP or AVIF image for receipt evidence.',
        });
      }
    })
    .transform((data) => ({
      input: {
        cashAmount: Number(data.cashAmount),
        feeDeducted: Number(data.feeDeducted),
        bankReference: data.bankReference,
        evidence: data.evidence,
      } satisfies CodReceiptInput,
      image: data.evidenceImage,
    }));
}

export type CodReceiptFormValues = {
  cashAmount: string;
  feeDeducted: string;
  bankReference: string;
  evidence: string;
  evidenceImage?: File;
};
