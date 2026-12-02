import { OpenShopPage } from '@/features/shop-onboarding/components/OpenShopPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { createShop, push, request } = vi.hoisted(() => ({
  createShop: vi.fn(),
  push: vi.fn(),
  request: vi.fn(),
}));

const mediaId = '11111111-1111-4111-8111-111111111111';
const shopId = '22222222-2222-4222-8222-222222222222';
const uploadUrl = 'https://storage.example.test/logo';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'owner' } },
  }),
}));
vi.mock('@/modules/shop/hooks/use-shop-memberships', () => ({
  shopMembershipsQueryKey: ['pickup-shop-memberships'],
  useShopMemberships: () => ({ data: null }),
}));
vi.mock('@/shared/api/orval-request', () => ({ orvalRequest: request }));
vi.mock('@/shared/api/query-generated/shops/shops', () => ({
  useShopControllerCreate: () => ({ mutateAsync: createShop }),
}));

function renderOpenShop() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OpenShopPage />
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText(/shop name/i), {
    target: { value: ' Hanoi Archive ' },
  });
  return screen.getByRole('button', { name: 'Continue to pickup address' });
}

function selectLogo() {
  const file = new File(['test logo'], 'logo.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText(/shop logo \(required\)/i), {
    target: { files: [file] },
  });
  return file;
}

describe('Open shop', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue(
      'blob:http://localhost/logo',
    );
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    createShop.mockResolvedValue({ data: { id: shopId } });
    request.mockResolvedValue({
      data: {
        id: mediaId,
        uploadUrl,
        method: 'PUT',
        headers: { 'Content-Type': 'image/png' },
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('requires a logo, then creates the shop only once after upload', async () => {
    const fetchLogo = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchLogo);

    const submit = renderOpenShop();
    expect(submit).toBeDisabled();
    const file = selectLogo();
    const form = (submit as HTMLButtonElement).form!;
    fireEvent.submit(form);
    fireEvent.submit(form);

    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        '/selling/pickup?shopId=' + shopId + '&onboarding=true',
      ),
    );
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        url: '/api/media/upload-ticket',
        data: {
          mimeType: 'image/png',
          sizeBytes: file.size,
          visibility: 'public',
        },
      }),
    );
    expect(fetchLogo).toHaveBeenCalledWith(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: file,
    });
    expect(createShop).toHaveBeenCalledExactlyOnceWith({
      data: { name: 'Hanoi Archive', description: null, logoMediaId: mediaId },
    });
    expect(fetchLogo).toHaveBeenCalledBefore(createShop);
  });

  it('keeps the form available when the file could not be uploaded', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    const submit = renderOpenShop();
    selectLogo();
    fireEvent.click(submit);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /could not upload/i,
    );
    expect(createShop).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(submit).toBeEnabled();
  });
});
