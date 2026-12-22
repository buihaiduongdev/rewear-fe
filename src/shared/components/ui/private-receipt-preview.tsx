'use client';

import type { ReactNode } from 'react';

import Image from 'next/image';

import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { usePrivateReceiptPreview } from '@/shared/hooks/use-private-receipt-preview';

export function PrivateImageLightboxDialog({
  url,
  title,
  description = 'Private image preview',
  onClose,
}: {
  url: string | undefined;
  title: string;
  description?: string;
  onClose: () => void;
}) {
  if (!url) return null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <Image
          src={url}
          width={800}
          height={640}
          unoptimized
          alt={title}
          className="h-auto w-full rounded-md"
        />
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-semibold underline"
        >
          Open image in a new tab
        </a>
      </DialogContent>
    </Dialog>
  );
}

export function PrivateReceiptPreview({
  label,
  getUrl,
  description = 'Private receipt image',
  className = 'min-h-9 font-semibold underline underline-offset-4',
  icon,
}: {
  label: string;
  getUrl: () => Promise<string>;
  description?: string;
  className?: string;
  icon?: ReactNode;
}) {
  const preview = usePrivateReceiptPreview(getUrl);
  return (
    <>
      <button
        type="button"
        className={className}
        disabled={preview.isPending}
        onClick={() => preview.mutate()}
      >
        {icon}
        {preview.isPending ? 'Loading…' : label}
      </button>
      {preview.isError && (
        <p role="alert" className="text-destructive text-xs">
          {getApiErrorMessage(preview.error)}
        </p>
      )}
      <PrivateImageLightboxDialog
        url={preview.data}
        title={label}
        description={description}
        onClose={() => preview.reset()}
      />
    </>
  );
}
