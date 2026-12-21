'use client';

import type { ReactNode } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export function DisputeCaseDrawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        side="left"
        showCloseButton={false}
        className="max-w-[600px] sm:max-w-[600px]"
      >
        {open && (
          <>
            <div className="border-rewear-border shrink-0 space-y-3 border-b p-6">
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
                >
                  <span>Close</span>
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <DialogHeader className="gap-1">
                <DialogTitle className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
                  {title}
                </DialogTitle>
                {subtitle && (
                  <DialogDescription className="text-rewear-muted text-xs">
                    {subtitle}
                  </DialogDescription>
                )}
              </DialogHeader>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
