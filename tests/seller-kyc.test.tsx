import { SellerKycForm } from '@/features/seller-dashboard/components/SellerKycForm';
import { SellerKycPage } from '@/features/seller-dashboard/components/SellerKycPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const { request, uploadPrivateMedia, membership, pickup } = vi.hoisted(() => ({
  request: vi.fn(),
  uploadPrivateMedia: vi.fn(),
  membership: vi.fn(),
  pickup: vi.fn(),
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'test-user' } },
  }),
}));
vi.mock('@/modules/shop/hooks/use-shop-memberships', () => ({
  useShopMemberships: membership,
}));
vi.mock(
  '@/shared/api/query-generated/pickup-locations/pickup-locations',
  () => ({ usePickupLocationControllerFindShop: pickup }),
);
vi.mock('@/features/seller-dashboard/components/SellerWorkspaceLayout', () => ({
  SellerWorkspaceLayout: ({ children }: { children: React.ReactNode }) =>
    children,
}));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: request }));
vi.mock('@/shared/api/private-media', () => ({ uploadPrivateMedia }));

beforeEach(() => vi.clearAllMocks());

it('submits one KYC request with two uploaded media IDs and the shop header', async () => {
  uploadPrivateMedia
    .mockResolvedValueOnce('front-media')
    .mockResolvedValueOnce('back-media');
  request.mockResolvedValue({
    data: { submittedAt: '2026-11-25T10:00:00.000Z' },
  });
  const shopId = '22222222-2222-4222-8222-222222222222';
  const onSubmitted = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SellerKycForm shopId={shopId} canSubmit onSubmitted={onSubmitted} />
    </QueryClientProvider>,
  );

  const submit = screen.getByRole('button', { name: 'Submit KYC' });
  fireEvent.change(screen.getByLabelText('CCCD number'), {
    target: { value: '000000000001' },
  });
  const front = new File(['mock front'], 'front.png', { type: 'image/png' });
  const back = new File(['mock back'], 'back.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText('Front of CCCD'), {
    target: { files: [front] },
  });
  expect(submit).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Back of CCCD'), {
    target: { files: [back] },
  });
  expect(submit).toBeEnabled();
  const form = (submit as HTMLButtonElement).form!;
  fireEvent.submit(form);
  fireEvent.submit(form);

  await waitFor(() => expect(onSubmitted).toHaveBeenCalledOnce());
  expect(uploadPrivateMedia.mock.calls).toEqual([[front], [back]]);
  expect(request).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      method: 'POST',
      url: '/api/shops/' + shopId + '/kyc',
      data: {
        identity: { documentNumber: '000000000001' },
        frontMediaId: 'front-media',
        backMediaId: 'back-media',
      },
    }),
    { headers: { 'Content-Type': 'application/json', 'X-Shop-Id': shopId } },
  );
});

it.each([
  ['INACTIVE', 'STALE', false],
  ['INACTIVE', 'CONNECTED', true],
  ['ACTIVE', 'CONNECTED', false],
] as const)(
  'shows the KYC form only for an inactive shop with GHN connected (%s, %s)',
  async (status, ghnSyncStatus, showsForm) => {
    const id = '22222222-2222-4222-8222-222222222222';
    membership.mockReturnValue({
      data: {
        data: {
          memberRole: 'OWNER',
          shop: { id, name: 'Fixture shop', status },
        },
      },
    });
    pickup.mockReturnValue({
      data: {
        data: {
          location: {
            ghnSyncStatus,
            ghnShopId: ghnSyncStatus === 'CONNECTED' ? 123 : null,
          },
        },
      },
    });
    request.mockRejectedValue({
      isAxiosError: true,
      response: { status: 404 },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SellerKycPage />
      </QueryClientProvider>,
    );

    if (showsForm) {
      expect(await screen.findByLabelText('CCCD number')).toBeInTheDocument();
    } else if (status === 'ACTIVE') {
      expect(await screen.findByText('Shop verified')).toBeInTheDocument();
    } else {
      expect(
        await screen.findByRole('link', { name: 'Manage pickup address' }),
      ).toHaveAttribute('href', '/selling/pickup?shopId=' + id);
    }
    expect(Boolean(screen.queryByLabelText('CCCD number'))).toBe(showsForm);
    expect(request).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        method: 'GET',
        url: '/api/shops/' + id + '/kyc',
      }),
      expect.objectContaining({ headers: { 'X-Shop-Id': id } }),
    );
  },
);

it('shows a retry on a server error instead of treating it as a new KYC', async () => {
  request.mockRejectedValue({ isAxiosError: true, response: { status: 503 } });
  membership.mockReturnValue({
    data: {
      data: {
        memberRole: 'OWNER',
        shop: { id: 'shop-1', name: 'Fixture shop', status: 'INACTIVE' },
      },
    },
  });
  pickup.mockReturnValue({
    data: {
      data: { location: { ghnSyncStatus: 'CONNECTED', ghnShopId: 123 } },
    },
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SellerKycPage />
    </QueryClientProvider>,
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load verification details',
  );
  expect(screen.queryByLabelText('CCCD number')).not.toBeInTheDocument();
});
