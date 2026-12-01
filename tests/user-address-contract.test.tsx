import { useUserAddressForm } from '@/modules/address/hooks/use-user-address-form';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const { create, update } = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
}));
vi.mock('@/shared/api/query-generated/user-addresses/user-addresses', () => ({
  useUserAddressControllerCreate: () => ({ mutate: create }),
  useUserAddressControllerUpdate: () => ({ mutate: update }),
}));
vi.mock('@/modules/address/hooks/use-administrative-divisions', () => ({
  useAdministrativeDivisions: () => ({
    provinces: {},
    districts: {},
    wards: {},
  }),
}));

beforeEach(() => vi.clearAllMocks());

it.each([undefined, 'address-1'])(
  'submits the current strict address body (id: %s)',
  async (addressId) => {
    const { result } = renderHook(() =>
      useUserAddressForm({
        addressId,
        initialValues: {
          recipientName: ' Example Person ',
          phone: '0912 345 678',
          addressLine: ' 12 Hang Bac ',
          provinceId: 201,
          districtId: 1482,
          wardCode: '00001',
          isDefault: true,
        },
      }),
    );
    await act(async () => {
      await result.current.onSubmit();
    });
    const body = {
      recipientName: 'Example Person',
      phone: '0912345678',
      addressLine: '12 Hang Bac',
      provinceId: 201,
      districtId: 1482,
      wardCode: '00001',
      isDefault: true,
    };
    expect((addressId ? update : create).mock.calls[0]?.[0]).toEqual(
      addressId ? { id: addressId, data: body } : { data: body },
    );
  },
);
