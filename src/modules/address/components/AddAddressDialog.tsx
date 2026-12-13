'use client';

import { useState } from 'react';

import type { UserAddressControllerCreate201Data } from '@/shared/api/models';

import { AddressFormDialog } from './AddressFormDialog';

type AddAddressDialogProps = {
  disabled?: boolean;
  onCreated: (address: UserAddressControllerCreate201Data) => void;
  trigger?: React.ReactNode;
};

export function AddAddressDialog({
  disabled = false,
  onCreated,
  trigger,
}: AddAddressDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="min-h-11 cursor-pointer text-left text-sm font-semibold underline underline-offset-4 disabled:opacity-50"
      >
        {trigger ?? 'Add address'}
      </button>
      <AddressFormDialog
        open={open}
        onOpenChange={setOpen}
        onSaved={onCreated}
      />
    </>
  );
}
