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
      modal={false}
      disablePointerDismissal
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="bg-rewear-surface text-rewear-text border-rewear-border data-open:slide-in-from-left data-closed:slide-out-to-left data-open:zoom-in-100 data-closed:zoom-out-100 top-0 left-0 flex h-dvh max-h-dvh w-full max-w-[600px] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 border-r p-0 shadow-2xl duration-200 outline-none sm:max-w-[600px]"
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
