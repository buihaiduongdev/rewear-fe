import type { UserAddressFormValues } from '@/modules/address';
import type { UserAddressControllerFindAll200DataItem } from '@/shared/api/models';

export type AddressRecord = UserAddressControllerFindAll200DataItem;

export function formatFullAddress(address: AddressRecord) {
  return [
    address.addressLine,
    address.wardName,
    address.districtName,
    address.provinceName,
  ]
    .filter(Boolean)
    .join(', ');
}

export function toAddressFormValues(
  address: AddressRecord | null,
): Partial<UserAddressFormValues> | undefined {
  if (!address) return undefined;
  return {
    recipientName: address.recipientName,
    phone: address.phone,
    addressLine: address.addressLine,
    provinceId: address.provinceId ?? '',
    districtId: address.districtId ?? '',
    wardCode: address.wardCode ?? '',
    isDefault: address.isDefault,
  };
}
