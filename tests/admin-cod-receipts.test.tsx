import CodReceiptsPage from '@/app/admin/cod-receipts/page';
import { axiosClient } from '@/shared/api/axios-client';
import { formatPrice } from '@/shared/utils/product';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'admin', role: 'ADMIN' } },
  }),
}));

vi.mock('@/shared/api/axios-client', () => {
  const get = vi.fn();
  const post = vi.fn();
  return {
    axiosClient: {
      get,
      post,
      request: vi.fn((config: {
        url?: string;
        method?: string;
        params?: unknown;
        signal?: AbortSignal;
        data?: unknown;
      }) =>
        config.method === 'POST'
          ? post(config.url, config.data)
          : get(config.url, { params: config.params, signal: config.signal }),
      ),
    },
  };
});

it('records partial cash and fees before completing the remaining COD balance', async () => {
  const order = {
    orderId: '9fc1a4c2-12f0-4b58-a4da-0d88b3d95908',
    orderCode: 'RW-50A4CD957D',
    expectedAmount: 105_000,
    cashReceived: 0,
    feeDeducted: 0,
  };
  const partial = { ...order, cashReceived: 60_000, feeDeducted: 5_000 };
  const final = { ...partial, cashReceived: 100_000 };
  const queue = (items: (typeof order)[]) => ({
    data: { items, nextOffset: null },
  });
  vi.mocked(axiosClient.get)
    .mockResolvedValueOnce(queue([order]))
    .mockResolvedValueOnce(queue([partial]))
    .mockResolvedValue(queue([]));
  vi.mocked(axiosClient.post)
    .mockResolvedValueOnce({ data: partial })
    .mockResolvedValueOnce({ data: final });

  render(
    <QueryClientProvider client={new QueryClient()}>
      <CodReceiptsPage />
    </QueryClientProvider>,
  );

  const formButton = { name: `Record receipt for ${order.orderCode}` };
  expect(screen.getByRole('link', { name: 'COD Receipts' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  const recordButton = await screen.findByRole('button', formButton);
  expect(screen.getByText('Awaiting first receipt')).toBeVisible();
  expect(
    screen.getByText('Still to reconcile').nextElementSibling?.textContent,
  ).toBe(formatPrice(105_000));
  fireEvent.click(recordButton);
  expect(axiosClient.get).toHaveBeenCalledWith('/admin/orders/cod/receipts', {
    params: { offset: 0 },
    signal: expect.any(AbortSignal),
  });

  const fill = (cash: number, fee: number, reference: string) => {
    fireEvent.change(screen.getByLabelText('Cash received (VND)'), {
      target: { value: String(cash) },
    });
    fireEvent.change(screen.getByLabelText('Carrier fee deducted (VND)'), {
      target: { value: String(fee) },
    });
    fireEvent.change(screen.getByLabelText('Bank reference'), {
      target: { value: reference },
    });
    fireEvent.change(screen.getByLabelText('Evidence'), {
      target: { value: 'Statement and carrier reconciliation' },
    });
  };
  const submit = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Save receipt' }));

  fill(105_000, 5_000, 'BANK-FIRST');
  submit();
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Cash and carrier fee together cannot exceed the remaining balance.',
  );
  expect(axiosClient.post).not.toHaveBeenCalled();

  fill(60_000, 5_000, 'BANK-FIRST');
  submit();
  const notice = await screen.findByText(/Receipt recorded for RW-50A4CD957D/);
  expect(notice.textContent).toContain(formatPrice(40_000));
  expect(axiosClient.post).toHaveBeenNthCalledWith(
    1,
    `/admin/orders/${order.orderId}/cod/receipts`,
    {
      cashAmount: 60_000,
      feeDeducted: 5_000,
      bankReference: 'BANK-FIRST',
      evidence: 'Statement and carrier reconciliation',
    },
  );

  await waitFor(() =>
    expect(screen.getByRole('button', formButton)).toBeEnabled(),
  );
  expect(screen.getByText('Partial receipt')).toBeVisible();
  expect(
    screen.getByText('Still to reconcile').nextElementSibling?.textContent,
  ).toBe(formatPrice(40_000));
  expect(screen.getByText(/check the bank statement/i)).toBeVisible();
  fireEvent.click(screen.getByRole('button', formButton));
  fill(40_000, 0, 'BANK-FINAL');
  submit();
  expect(
    await screen.findByText('RW-50A4CD957D is fully reconciled.'),
  ).toBeInTheDocument();
  expect(
    await screen.findByText('No COD receipts awaiting reconciliation.'),
  ).toBeInTheDocument();
  expect(axiosClient.post).toHaveBeenCalledTimes(2);
});

it('shows recorded evidence and loads fresh receipt history after reconciliation', async () => {
  const historyPath = '/admin/orders/cod/receipts/history';
  const order = {
    orderId: '9fc1a4c2-12f0-4b58-a4da-0d88b3d95908',
    orderCode: 'RW-50A4CD957D',
    expectedAmount: 105_000,
    cashReceived: 0,
    feeDeducted: 0,
  };
  const entry = {
    id: '8fc1a4c2-12f0-4b58-a4da-0d88b3d95908',
    orderId: order.orderId,
    orderCode: order.orderCode,
    cashAmount: 100_000,
    feeDeducted: 5_000,
    bankReference: 'BANK-FINAL',
    evidence: 'Statement and carrier reconciliation',
    recordedAt: '2026-12-10T08:30:00.000Z',
    actorId: '7fc1a4c2-12f0-4b58-a4da-0d88b3d95908',
    actorName: 'Receipt Admin',
  };
  const older = {
    ...entry,
    id: '6fc1a4c2-12f0-4b58-a4da-0d88b3d95908',
    bankReference: 'BANK-OLDER',
    actorName: null,
  };
  let recorded = false;
  vi.mocked(axiosClient.get).mockImplementation(async (path, options) => {
    if (path === historyPath) {
      if (!recorded) return { data: { items: [], nextOffset: null } };
      const params = options?.params as { offset: number };
      return params.offset === 100
        ? { data: { items: [older], nextOffset: null } }
        : { data: { items: [entry], nextOffset: 100 } };
    }
    return { data: { items: recorded ? [] : [order], nextOffset: null } };
  });
  vi.mocked(axiosClient.post).mockImplementation(async () => {
    recorded = true;
    return { data: { ...order, cashReceived: 100_000, feeDeducted: 5_000 } };
  });

  render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { staleTime: Infinity } },
        })
      }
    >
      <CodReceiptsPage />
    </QueryClientProvider>,
  );
  const historyTab = screen.getByRole('tab', { name: 'History' });
  fireEvent.click(historyTab);
  expect(await screen.findByText('No recorded COD receipts.')).toBeVisible();
  fireEvent.click(screen.getByRole('tab', { name: 'Awaiting reconciliation' }));
  fireEvent.click(
    await screen.findByRole('button', {
      name: `Record receipt for ${order.orderCode}`,
    }),
  );
  for (const [label, value] of [
    ['Cash received (VND)', '100000'],
    ['Carrier fee deducted (VND)', '5000'],
    ['Bank reference', entry.bankReference],
    ['Evidence', entry.evidence],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(screen.getByRole('button', { name: 'Save receipt' }));
  expect(
    await screen.findByText('No COD receipts awaiting reconciliation.'),
  ).toBeVisible();

  fireEvent.click(historyTab);
  expect(await screen.findByText(entry.bankReference)).toBeVisible();
  expect(screen.getByText(entry.orderCode)).toBeVisible();
  expect(screen.getByText(entry.evidence)).toBeVisible();
  expect(screen.getByText(entry.actorName)).toBeVisible();
  for (const amount of [entry.cashAmount, entry.feeDeducted]) {
    expect(
      screen.getByText(formatPrice(amount), { normalizer: (value) => value }),
    ).toBeVisible();
  }
  expect(screen.getByText(/10 Dec 2026.*15:30/)).toHaveAttribute(
    'datetime',
    entry.recordedAt,
  );
  expect(
    screen.queryByRole('button', { name: /Record receipt for/ }),
  ).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText(older.bankReference)).toBeVisible();
  expect(screen.getByText(older.actorId)).toBeVisible();
  expect(axiosClient.get).toHaveBeenCalledWith(historyPath, {
    params: { offset: 100 },
    signal: expect.any(AbortSignal),
  });
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
  expect(await screen.findByText(entry.bankReference)).toBeVisible();
});
