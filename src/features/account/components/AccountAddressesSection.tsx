'use client';

import { AddressFormDialog } from '@/modules/address';
import { Badge } from '@/shared/components/ui/badge';
import { MapPin, Plus, Trash2 } from 'lucide-react';

import { useAccountAddresses } from '../hooks/use-account-addresses';
import { formatFullAddress } from '../utils/account-address.util';

export function AccountAddressesSection({
  enabled,
  userId,
}: {
  enabled: boolean;
  userId?: string;
}) {
  const {
    addresses,
    isPending,
    isError,
    refetch,
    isMutating,
    isRemoving,
    addressDialogOpen,
    editingAddressId,
    editingInitialValues,
    confirmDeleteId,
    setConfirmDeleteId,
    actionError,
    handleSetDefault,
    handleDelete,
    openNewAddressDialog,
    openEditAddressDialog,
    handleDialogOpenChange,
    handleAddressSaved,
  } = useAccountAddresses({ enabled, userId });

  return (
    <section
      aria-labelledby="addresses-heading"
      className="border-rewear-border space-y-5 border p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="addresses-heading"
            className="text-[22px] leading-7 font-semibold tracking-[-0.02em]"
          >
            Saved addresses
          </h2>
          <p className="text-rewear-muted mt-1 text-sm">
            Manage Vietnam delivery addresses for checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewAddressDialog}
          className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-11 cursor-pointer items-center gap-2 px-4 text-sm font-semibold transition"
        >
          <Plus size={16} aria-hidden="true" />
          Add address
        </button>
      </div>

      {actionError && (
        <p role="alert" className="text-destructive text-sm">
          {actionError}
        </p>
      )}

      {isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading addresses…
        </p>
      ) : isError ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Could not load your saved addresses.</p>
          <button
            type="button"
            onClick={refetch}
            className="min-h-11 cursor-pointer font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="bg-rewear-soft space-y-3 p-6 text-sm">
          <div className="flex items-center gap-2 font-semibold">
            <MapPin size={16} aria-hidden="true" />
            <span>No saved addresses yet</span>
          </div>
          <p className="text-rewear-muted">
            Add your shipping address now so checkout takes a single step.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((address) => {
            const isDeleting = confirmDeleteId === address.id;

            return (
              <article
                key={address.id}
                className="border-rewear-border flex flex-col justify-between gap-4 border p-4 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold">
                      {address.recipientName}
                    </h3>
                    <span className="text-rewear-muted font-mono text-xs">
                      {address.phone}
                    </span>
                    {address.isDefault && (
                      <Badge variant="secondary">Default</Badge>
                    )}
                  </div>
                  <p className="text-rewear-muted text-sm leading-6">
                    {formatFullAddress(address)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => void handleSetDefault(address.id)}
                      className="min-h-11 cursor-pointer underline underline-offset-4 disabled:opacity-50"
                    >
                      Set as default
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => openEditAddressDialog(address)}
                    className="min-h-11 cursor-pointer underline underline-offset-4 disabled:opacity-50"
                  >
                    Edit
                  </button>
                  {isDeleting ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isRemoving}
                        onClick={() => void handleDelete(address.id)}
                        className="text-destructive min-h-11 cursor-pointer underline underline-offset-4"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-rewear-muted min-h-11 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => setConfirmDeleteId(address.id)}
                      className="text-rewear-muted hover:text-destructive inline-flex min-h-11 cursor-pointer items-center gap-1 disabled:opacity-50"
                      aria-label={`Delete address for ${address.recipientName}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AddressFormDialog
        open={addressDialogOpen}
        onOpenChange={handleDialogOpenChange}
        addressId={editingAddressId}
        initialValues={editingInitialValues}
        onSaved={handleAddressSaved}
      />
    </section>
  );
}
