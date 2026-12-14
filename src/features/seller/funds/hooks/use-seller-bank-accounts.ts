'use client';

import { useState } from 'react';

import {
  type ShopBankAccount,
  shopBankAccountsQueryKey,
} from '@/modules/shop/api/shop-bank-accounts';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  shopFinanceControllerDeleteBank,
  shopFinanceControllerViewPayouts,
} from '@/shared/api/generated/shop-finance/shop-finance';
import { useToastStore } from '@/shared/stores/toast.store';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export function useSellerBankAccounts({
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
    queryFn: ({ signal }) =>
      shopFinanceControllerViewPayouts(shopId, { signal }),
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

  const confirmDelete = (accountId: string) => {
    setActionError('');
    deleteMutation.mutate(accountId);
  };

  const handleSaved = async () => {
    await queryClient.invalidateQueries({
      queryKey: shopBankAccountsQueryKey(shopId),
    });
    addToast({
      type: 'success',
      title: editing ? 'Bank account updated' : 'Bank account added',
      durationMs: 3000,
    });
    setModalOpen(false);
  };

  return {
    accounts: payoutsQuery.data?.data.accounts ?? [],
    isPending: payoutsQuery.isPending,
    isError: payoutsQuery.isError,
    refetch: () => void payoutsQuery.refetch(),
    isDeleting: deleteMutation.isPending,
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
  };
}
