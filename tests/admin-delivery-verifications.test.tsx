import DeliveryVerificationsPage from '@/app/admin/delivery-verifications/page';
import { axiosClient } from '@/shared/api/axios-client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'admin', name: 'Admin', role: 'ADMIN' } },
  }),
}));

vi.mock('@/shared/api/axios-client', () => ({
  axiosClient: { get: vi.fn(), post: vi.fn() },
}));

it('lets admin verify a queued delivery with a time in Vietnam and evidence', async () => {
  const id = '9fc1a4c2-12f0-4b58-a4da-0d88b3d95908';
  vi.mocked(axiosClient.get)
    .mockResolvedValueOnce({
      data: {
        items: [
          {
            id,
            orderCode: 'RW-50A4CD957D',
            shopName: 'Demo shop',
            trackingCode: 'GHN123',
            createdAt: '2026-12-08T06:00:00Z',
            observedAt: '2026-12-08T08:00:00Z',
          },
        ],
        nextOffset: null,
      },
    })
    .mockResolvedValue({ data: { items: [], nextOffset: null } });
  vi.mocked(axiosClient.post).mockResolvedValue({ data: {} });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DeliveryVerificationsPage />
    </QueryClientProvider>,
  );

  fireEvent.click(
    await screen.findByRole('button', { name: 'Verify RW-50A4CD957D' }),
  );
  fireEvent.change(screen.getByLabelText('Delivered at (Vietnam time)'), {
    target: { value: '2026-12-08T14:00' },
  });
  fireEvent.change(screen.getByLabelText('Reason'), {
    target: { value: 'GHN confirmed delivery' },
  });
  fireEvent.change(screen.getByLabelText('Carrier evidence'), {
    target: { value: 'GHN123 tracking history' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save verification' }));

  await waitFor(() =>
    expect(axiosClient.post).toHaveBeenCalledWith(
      `/admin/orders/${id}/delivery-verification`,
      {
        deliveredAt: '2026-12-08T07:00:00.000Z',
        reason: 'GHN confirmed delivery',
        evidence: 'GHN123 tracking history',
      },
    ),
  );
  expect(
    await screen.findByText('RW-50A4CD957D verified.'),
  ).toBeInTheDocument();
  expect(
    await screen.findByText('No deliveries awaiting verification.'),
  ).toBeInTheDocument();
});
