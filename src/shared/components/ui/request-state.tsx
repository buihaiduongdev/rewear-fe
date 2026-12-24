'use client';

import { useEffect } from 'react';

import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import { InboxIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Lock } from 'lucide-react';

export function ErrorNotice({ message }: { message: string }) {
  const addToast = useToastStore((state) => state.addToast);

  useEffect(() => {
    addToast({
      type: 'error',
      durationMs: TOAST_DURATION_MS.DEFAULT,
      title: 'Request failed',
      description: message,
    });
  }, [addToast, message]);

  return null;
}

export function EmptyPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-6 py-10 text-center">
      <HugeiconsIcon
        icon={InboxIcon}
        size={24}
        className="text-muted-foreground"
      />
      <p className="mt-3 text-sm font-medium">{title}</p>
      <p className="text-muted-foreground mt-1 max-w-sm text-xs">
        {description}
      </p>
    </div>
  );
}

export function PermissionDeniedPanel({
  title = 'Access restricted',
  description = 'You do not have permission to view this section. Ask the shop owner to grant access if you need it.',
  permissionLabel,
  actionLabel,
  onAction,
}: {
  title?: string;
  description?: string;
  permissionLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      role="alert"
      className="border-rewear-border bg-rewear-surface flex min-h-64 flex-col items-center justify-center border px-6 py-12 text-center"
    >
      <div className="bg-rewear-soft text-rewear-muted flex size-12 items-center justify-center rounded-full">
        <Lock size={20} aria-hidden="true" />
      </div>
      <h2 className="text-rewear-text mt-4 text-lg font-semibold">{title}</h2>
      <p className="text-rewear-muted mt-1.5 max-w-md text-sm">{description}</p>
      {permissionLabel && (
        <span className="border-rewear-border bg-rewear-soft text-rewear-muted mt-3 inline-flex items-center border px-2.5 py-1 text-xs font-medium">
          Required: {permissionLabel}
        </span>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="border-rewear-border text-rewear-text hover:bg-rewear-soft mt-5 inline-flex min-h-10 cursor-pointer items-center border px-4 text-sm font-semibold transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingPanel({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-border divide-y" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex h-16 items-center gap-3 px-4">
          <div className="bg-muted size-8 animate-pulse rounded-md" />
          <div className="flex-1 space-y-2">
            <div className="bg-muted h-3 w-1/3 animate-pulse rounded-sm" />
            <div className="bg-muted h-2.5 w-1/2 animate-pulse rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}
