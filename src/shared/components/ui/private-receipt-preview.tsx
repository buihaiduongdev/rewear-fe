'use client';

import Image from 'next/image';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { usePrivateReceiptPreview } from '@/shared/hooks/use-private-receipt-preview';

export function PrivateReceiptPreview({
  label,
  getUrl,
}: {
  label: string;
  getUrl: () => Promise<string>;
}) {
  const preview = usePrivateReceiptPreview(getUrl);
  return (
    <>
      <button
        type="button"
        className="min-h-9 font-semibold underline underline-offset-4"
        disabled={preview.isPending}
        onClick={() => preview.mutate()}
      >
        {preview.isPending ? 'Loading receipt…' : label}
      </button>
      {preview.isError && (
        <p role="alert" className="text-destructive text-xs">
          {getApiErrorMessage(preview.error)}
        </p>
      )}
      {preview.data && (
        <Dialog open onOpenChange={(open) => !open && preview.reset()}>
          <DialogContent className="max-h-[90dvh] overflow-y-auto">
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>Private receipt image</DialogDescription>
            <Image
              src={preview.data}
              width={800}
              height={640}
              unoptimized
              alt="Receipt"
              className="h-auto w-full"
            />
            <a
              href={preview.data}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold underline"
            >
              Open image in a new tab
            </a>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
