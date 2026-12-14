import type { ReactElement, ReactNode } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';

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
  options?: { mutationsRetry?: boolean; staleTime?: number },
) {
  const client = createTestQueryClient(options);
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
    ),
  };
}

export function createQueryWrapper(client = createTestQueryClient()) {
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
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
