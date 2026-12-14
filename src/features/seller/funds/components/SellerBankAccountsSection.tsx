'use client';

import { ShopBankAccountDialog } from '@/modules/shop';
import { Badge } from '@/shared/components/ui/badge';
import { Landmark, Plus, Trash2 } from 'lucide-react';

import { useSellerBankAccounts } from '../hooks/use-seller-bank-accounts';

export function SellerBankAccountsSection({
  shopId,
  isOwner,
}: {
  shopId: string;
  isOwner: boolean;
}) {
  const {
    accounts,
    isPending,
    isError,
    refetch,
    isDeleting,
    modalOpen,
    setModalOpen,
    editing,
    confirmDeleteId,
    setConfirmDeleteId,
    actionError,
    openAdd,
    openEdit,
    confirmDelete,
    handleSaved,
  } = useSellerBankAccounts({ shopId, isOwner });

  if (!isOwner) {
    return (
      <section className="border-rewear-border space-y-2 border bg-white p-6">
        <h3 className="text-lg font-semibold">Payout bank accounts</h3>
        <p className="text-rewear-muted text-sm">
          Only the shop owner can view or manage payout bank accounts.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="shop-bank-heading"
      className="border-rewear-border space-y-5 border bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 id="shop-bank-heading" className="text-lg font-semibold">
            Payout bank accounts
          </h3>
          <p className="text-rewear-muted mt-1 text-sm">
            Bank accounts where completed seller payouts are transferred.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-11 cursor-pointer items-center gap-2 px-4 text-sm font-semibold transition"
        >
          <Plus size={16} aria-hidden="true" />
          Add bank account
        </button>
      </div>

      {actionError && (
        <p role="alert" className="text-destructive text-sm">
          {actionError}
        </p>
      )}

      {isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading bank accounts…
        </p>
      ) : isError ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Could not load payout bank accounts.</p>
          <button
            type="button"
            onClick={refetch}
            className="min-h-11 cursor-pointer font-semibold underline"
          >
            Retry
          </button>
        </div>
      ) : accounts.length === 0 ? (
        <div className="bg-rewear-soft space-y-2 p-5 text-sm">
          <div className="flex items-center gap-2 font-semibold">
            <Landmark size={16} aria-hidden="true" />
            <span>No bank account added yet</span>
          </div>
          <p className="text-rewear-muted">
            Add a payout bank account before requesting withdrawals.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="border-rewear-border flex flex-wrap items-center justify-between gap-4 border p-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold">
                    {account.bankCode}
                  </span>
                  <span className="font-mono text-sm">
                    {account.accountNumber}
                  </span>
                  {account.isDefault && (
                    <Badge variant="secondary">Default</Badge>
                  )}
                </div>
                <p className="text-rewear-muted text-sm">
                  {account.accountName}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => openEdit(account)}
                  className="min-h-11 cursor-pointer underline underline-offset-4"
                >
                  Edit
                </button>
                {confirmDeleteId === account.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => confirmDelete(account.id)}
                      className="text-destructive min-h-11 cursor-pointer underline underline-offset-4 disabled:opacity-50"
                    >
                      Confirm remove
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
                    disabled={isDeleting}
                    onClick={() => setConfirmDeleteId(account.id)}
                    className="text-rewear-muted hover:text-destructive inline-flex min-h-11 cursor-pointer items-center gap-1 disabled:opacity-50"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <ShopBankAccountDialog
          key={editing?.id ?? 'new-bank-account'}
          shopId={shopId}
          editing={editing}
          defaultIsDefault={accounts.length === 0}
          onClose={() => setModalOpen(false)}
          onSuccess={handleSaved}
        />
      )}
    </section>
  );
}
