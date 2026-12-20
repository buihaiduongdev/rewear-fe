'use client';

import { useMemo, useRef, useState } from 'react';

import {
  parseAsArrayOf,
  parseAsStringLiteral,
  useQueryState,
  useQueryStates,
} from 'nuqs';

import {
  codControllerListReceiptHistory,
  codControllerListReceipts,
  codControllerRecordReceipt,
} from '@/shared/api/generated/cod/cod';
import type {
  CodControllerRecordReceiptBody as CodReceiptInput,
  CodControllerListReceipts200DataItemsItem as CodReceiptSummary,
} from '@/shared/api/models';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { useToastStore } from '@/shared/stores/toast.store';
import { parseAsOffset } from '@/shared/utils/search-params.util';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { formatReceiptNotice } from '../utils/cod-receipt.util';

const COD_RECEIPT_TABS = ['queue', 'history'] as const;

export function useCodReceiptWorkspace(userId: string) {
  const client = useQueryClient();
  const queryKey = ['admin-cod-receipts', userId];
  const [tab, setTab] = useQueryState(
    'tab',
    parseAsStringLiteral(COD_RECEIPT_TABS).withDefault('queue'),
  );
  const [{ queueOffsets, historyOffsets }, setOffsetState] = useQueryStates({
    queueOffsets: parseAsArrayOf(parseAsOffset).withDefault([0]),
    historyOffsets: parseAsArrayOf(parseAsOffset).withDefault([0]),
  });
  const [selected, setSelected] = useState<CodReceiptSummary | null>(null);
  const [search, setSearch] = useState('');
  const uploadedImage = useRef<{ file: File; mediaId: string } | null>(null);

  const offsets = tab === 'queue' ? queueOffsets : historyOffsets;
  const queueOffset = queueOffsets.at(-1) ?? 0;
  const historyOffset = historyOffsets.at(-1) ?? 0;

  const queue = useQuery({
    queryKey: [...queryKey, 'queue', queueOffset],
    queryFn: ({ signal }) =>
      codControllerListReceipts({ offset: queueOffset }, { signal }).then(
        (response) => response.data,
      ),
    enabled: tab === 'queue',
    meta: { skipErrorToast: true },
  });

  const history = useQuery({
    queryKey: [...queryKey, 'history', historyOffset],
    queryFn: ({ signal }) =>
      codControllerListReceiptHistory(
        { offset: historyOffset },
        { signal },
      ).then((response) => response.data),
    enabled: tab === 'history',
    meta: { skipErrorToast: true },
  });

  const activeQuery = tab === 'queue' ? queue : history;
  const items = useMemo(() => {
    const rows = queue.data?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (item) =>
        item.orderCode.toLowerCase().includes(q) ||
        (item.shopName ?? '').toLowerCase().includes(q) ||
        (item.trackingCode ?? '').toLowerCase().includes(q),
    );
  }, [queue.data?.items, search]);
  const historyItems = useMemo(() => {
    const rows = history.data?.items ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (item) =>
        item.orderCode.toLowerCase().includes(q) ||
        item.bankReference.toLowerCase().includes(q) ||
        (item.actorName ?? '').toLowerCase().includes(q),
    );
  }, [history.data?.items, search]);
  const nextOffset = activeQuery.data?.nextOffset;

  const receipt = useMutation({
    mutationFn: async ({
      id,
      input,
      image,
    }: {
      id: string;
      input: CodReceiptInput;
      image?: File;
    }) => {
      if (!image) {
        return codControllerRecordReceipt(id, input).then(
          (response) => response.data,
        );
      }
      if (uploadedImage.current?.file !== image) {
        uploadedImage.current = {
          file: image,
          mediaId: await uploadPrivateMedia(image),
        };
      }
      return codControllerRecordReceipt(id, {
        ...input,
        evidenceMediaId: uploadedImage.current.mediaId,
      }).then((response) => response.data);
    },
    meta: { skipErrorToast: true, skipSuccessToast: true },
    onSuccess: async (updated) => {
      useToastStore.getState().addToast({
        type: 'success',
        title: formatReceiptNotice(updated),
      });
      setSelected(null);
      void setOffsetState({ queueOffsets: [0], historyOffsets: [0] });
      await client.invalidateQueries({ queryKey });
    },
  });

  const isBusy = activeQuery.isFetching || receipt.isPending;

  function handleTabChange(value: unknown) {
    if (value === 'queue' || value === 'history') {
      void setTab(value);
    }
  }

  function handleSelectReceipt(item: CodReceiptSummary) {
    receipt.reset();
    uploadedImage.current = null;
    setSelected(item);
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open && !receipt.isPending) {
      setSelected(null);
    }
  }

  function handlePreviousPage() {
    const next = offsets.slice(0, -1);
    void setOffsetState(
      tab === 'queue' ? { queueOffsets: next } : { historyOffsets: next },
    );
  }

  function handleNextPage() {
    if (nextOffset != null) {
      const next = [...offsets, nextOffset];
      void setOffsetState(
        tab === 'queue' ? { queueOffsets: next } : { historyOffsets: next },
      );
    }
  }

  function handleSaveReceipt(input: CodReceiptInput, image?: File) {
    if (!selected) return;
    receipt.mutate({ id: selected.orderId, input, image });
  }

  return {
    tab,
    search,
    setSearch,
    offsets,
    nextOffset,
    selected,
    queue,
    history,
    activeQuery,
    items,
    historyItems,
    receipt,
    isBusy,
    setSelected,
    handleTabChange,
    handleSelectReceipt,
    handleDialogOpenChange,
    handlePreviousPage,
    handleNextPage,
    handleSaveReceipt,
  };
}
