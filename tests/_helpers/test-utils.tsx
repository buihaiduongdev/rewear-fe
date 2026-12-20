import type { ReactElement, ReactNode } from 'react';

import { ToastViewport } from '@/shared/components/ui/toast';
import { useToastStore } from '@/shared/stores/toast.store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import {
  NuqsTestingAdapter,
  type OnUrlUpdateFunction,
} from 'nuqs/adapters/testing';

export function createTestQueryClient(options?: {
  mutationsRetry?: boolean;
  staleTime?: number;
}) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        ...(options?.staleTime !== undefined
          ? { staleTime: options.staleTime }
          : {}),
      },
      ...(options?.mutationsRetry !== undefined
        ? { mutations: { retry: options.mutationsRetry } }
        : {}),
    },
  });
}

export function renderWithQuery(
  ui: ReactElement,
  options?: {
    mutationsRetry?: boolean;
    staleTime?: number;
    searchParams?: string | Record<string, string> | URLSearchParams;
    onUrlUpdate?: OnUrlUpdateFunction;
  },
) {
  const client = createTestQueryClient(options);
  useToastStore.setState({ toasts: [] });
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>
        {ui}
        <ToastViewport />
      </QueryClientProvider>,
      {
      wrapper: ({ children }) => (
        <NuqsTestingAdapter
          hasMemory
          searchParams={options?.searchParams}
          onUrlUpdate={options?.onUrlUpdate}
        >
          {children}
        </NuqsTestingAdapter>
      ),
    }),
  };
}

export function createQueryWrapper(
  client = createTestQueryClient(),
  searchParams?: string | Record<string, string> | URLSearchParams,
) {
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return (
      <NuqsTestingAdapter hasMemory searchParams={searchParams}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </NuqsTestingAdapter>
    );
  };
}

export function makeMutate(fn: (...args: unknown[]) => unknown) {
  return (
    vars: unknown,
    opts?: {
      onSuccess?: (res: unknown) => void;
      onError?: (err: unknown) => void;
    },
  ) => {
    Promise.resolve()
      .then(() => fn(vars))
      .then(
        (res) => opts?.onSuccess?.(res),
        (err) => opts?.onError?.(err),
      );
  };
}
