import { getApiErrorMessage } from '@/shared/api/api-error';
import { isImageUploadFile } from '@/shared/api/media-upload';
import z from 'zod';

const codReceiptInputSchema = z.object({
  cashAmount: z.int().positive(),
  feeDeducted: z.int().nonnegative(),
  bankReference: z.string().trim().min(1, 'Enter the bank reference.').max(200),
  evidence: z.string().trim().min(1, 'Enter the receipt evidence.').max(2000),
  evidenceMediaId: z.uuid().optional(),
});

export function parseCodReceiptForm(fields: FormData, remaining: number) {
  const cash = String(fields.get('cashAmount') ?? '').trim();
  const fee = String(fields.get('feeDeducted') ?? '').trim();
  if (!/^\d+$/.test(cash) || !/^\d+$/.test(fee)) {
    return {
      ok: false,
      error:
        'Enter cash and carrier fees in whole VND using digits only. Enter 0 if there was no fee.',
    } as const;
  }

  const parsed = codReceiptInputSchema.safeParse({
    cashAmount: Number(cash),
    feeDeducted: Number(fee),
    bankReference: fields.get('bankReference'),
    evidence: fields.get('evidence'),
  });
  if (!parsed.success) {
    return { ok: false, error: getApiErrorMessage(parsed.error) } as const;
  }
  if (parsed.data.cashAmount + parsed.data.feeDeducted > remaining) {
    return {
      ok: false,
      error:
        'Cash and carrier fee together cannot exceed the remaining balance.',
    } as const;
  }

  const attachment = fields.get('evidenceImage');
  const image =
    attachment instanceof File && attachment.name ? attachment : undefined;
  if (image && !isImageUploadFile(image)) {
    return {
      ok: false,
      error: 'Choose a JPG, PNG, WebP or AVIF image for receipt evidence.',
    } as const;
  }

  return { ok: true, input: parsed.data, image } as const;
}
