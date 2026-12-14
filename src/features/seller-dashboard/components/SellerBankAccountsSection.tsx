'use client';

import { useState } from 'react';

import { ShopBankAccountDialog } from '@/modules/shop';
import {
  type ShopBankAccount,
  shopBankAccountsQueryKey,
} from '@/modules/shop/api/shop-bank-accounts';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerDeleteBank,
  shopFinanceControllerViewPayouts,
} from '@/shared/api/generated/shop-finance/shop-finance';
import { Badge } from '@/shared/components/ui/badge';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Landmark, Plus, Trash2 } from 'lucide-react';

export function SellerBankAccountsSection({
  shopId,
  isOwner,
}: {
  shopId: string;
  isOwner: boolean;
}) {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ShopBankAccount | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const payoutsQuery = useQuery({
    queryKey: shopBankAccountsQueryKey(shopId),
    queryFn: ({ signal }) => shopFinanceControllerViewPayouts(shopId, { signal }),
    enabled: Boolean(shopId && isOwner),
    meta: { skipErrorToast: true },
  });

  const deleteMutation = useMutation({
    mutationFn: (accountId: string) =>
      shopFinanceControllerDeleteBank(shopId, accountId),
    onSuccess: async () => {
      setConfirmDeleteId(null);
      await queryClient.invalidateQueries({
        queryKey: shopBankAccountsQueryKey(shopId),
      });
      addToast({
        type: 'success',
        title: 'Bank account removed',
        durationMs: 3000,
      });
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
    meta: { skipSuccessToast: true, skipErrorToast: true },
  });

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (account: ShopBankAccount) => {
    setEditing(account);
    setModalOpen(true);
  };

  const accounts = payoutsQuery.data?.data.accounts ?? [];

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

      {payoutsQuery.isPending ? (
        <p role="status" className="text-rewear-muted text-sm">
          Loading bank accounts…
        </p>
      ) : payoutsQuery.isError ? (
        <div role="alert" className="space-y-2 text-sm">
          <p>Could not load payout bank accounts.</p>
          <button
            type="button"
            onClick={() => void payoutsQuery.refetch()}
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
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        setActionError('');
                        deleteMutation.mutate(account.id);
                      }}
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
                    disabled={deleteMutation.isPending}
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
          onSuccess={async () => {
            await queryClient.invalidateQueries({
              queryKey: shopBankAccountsQueryKey(shopId),
            });
            addToast({
              type: 'success',
              title: editing ? 'Bank account updated' : 'Bank account added',
              durationMs: 3000,
            });
            setModalOpen(false);
          }}
        />
      )}
    </section>
  );
}
