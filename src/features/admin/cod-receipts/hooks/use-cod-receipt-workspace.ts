'use client';

import { useRef, useState } from 'react';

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
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { formatReceiptNotice } from '../utils/cod-receipt.util';

export type CodReceiptTab = 'queue' | 'history';

export function useCodReceiptWorkspace(userId: string) {
  const client = useQueryClient();
  const queryKey = ['admin-cod-receipts', userId];
  const [tab, setTab] = useState<CodReceiptTab>('queue');
  const [pageOffsets, setPageOffsets] = useState({ queue: [0], history: [0] });
  const [selected, setSelected] = useState<CodReceiptSummary | null>(null);
  const [notice, setNotice] = useState('');
  const uploadedImage = useRef<{ file: File; mediaId: string } | null>(null);

  const offsets = pageOffsets[tab];
  const queueOffset = pageOffsets.queue.at(-1) ?? 0;
  const historyOffset = pageOffsets.history.at(-1) ?? 0;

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
  const items = queue.data?.items ?? [];
  const historyItems = history.data?.items ?? [];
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
      setNotice(formatReceiptNotice(updated));
      setSelected(null);
      setPageOffsets({ queue: [0], history: [0] });
      await client.invalidateQueries({ queryKey });
    },
  });

  const isBusy = activeQuery.isFetching || receipt.isPending;

  function handleTabChange(value: unknown) {
    if (value === 'queue' || value === 'history') {
      setTab(value);
    }
  }

  function handleSelectReceipt(item: CodReceiptSummary) {
    receipt.reset();
    uploadedImage.current = null;
    setNotice('');
    setSelected(item);
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open && !receipt.isPending) {
      setSelected(null);
    }
  }

  function handlePreviousPage() {
    setPageOffsets((prev) => ({ ...prev, [tab]: offsets.slice(0, -1) }));
  }

  function handleNextPage() {
    if (nextOffset != null) {
      setPageOffsets((prev) => ({ ...prev, [tab]: [...offsets, nextOffset] }));
    }
  }

  function handleSaveReceipt(input: CodReceiptInput, image?: File) {
    if (!selected) return;
    receipt.mutate({ id: selected.orderId, input, image });
  }

  return {
    tab,
    offsets,
    nextOffset,
    selected,
    notice,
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
