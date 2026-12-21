'use client';

import { useState } from 'react';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { createQueryClient } from '@/shared/api/query-client';
import { ToastViewport } from '@/shared/components/ui/toast';
import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import {
  MutationCache,
  QueryCache,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { isAxiosError } from 'axios';

function showErrorToast(
  error: unknown,
  durationMs = TOAST_DURATION_MS.DEFAULT,
) {
  useToastStore.getState().addToast({
    type: 'error',
    durationMs,
    title: 'Request failed',
    description: getApiErrorMessage(error),
  });
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    return createQueryClient(
      new MutationCache({
        onError: (error, _, __, mutation) => {
          if (mutation.options.meta?.skipErrorToast) return;

          showErrorToast(
            error,
            typeof mutation.options.meta?.toastDurationMs === 'number'
              ? mutation.options.meta.toastDurationMs
              : undefined,
          );
        },
      }),
      new QueryCache({
        onError: (error, query) => {
          const status = isAxiosError(error) ? error.response?.status : null;
          if (
            query.options.meta?.skipErrorToast ||
            query.state.data !== undefined ||
            status === 401 ||
            status === 404
          ) {
            return;
          }

          showErrorToast(error);
        },
      }),
    );
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ToastViewport />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
