export type PickupFormValues = {
  contactName: string;
  phone: string;
  addressLine1: string;
  provinceId: number | '';
  districtId: number | '';
  wardCode: string;
};

export type PickupLocationLike = {
  contactName?: string;
  phone?: string;
  addressLine1?: string;
  provinceId?: number;
  districtId?: number;
  wardCode?: string;
} | null;

export function toPickupFormDefaults(
  initialLoc?: PickupLocationLike,
): PickupFormValues {
  return {
    contactName: initialLoc?.contactName ?? '',
    phone: initialLoc?.phone ?? '',
    addressLine1: initialLoc?.addressLine1 ?? '',
    provinceId: initialLoc?.provinceId ?? '',
    districtId: initialLoc?.districtId ?? '',
    wardCode: initialLoc?.wardCode ?? '',
  };
}

export function hasPickupFormChanged(
  current: PickupFormValues,
  initialLoc?: PickupLocationLike,
): boolean {
  if (!initialLoc) return true;
  return (
    current.contactName !== initialLoc.contactName ||
    current.phone !== initialLoc.phone ||
    current.addressLine1 !== initialLoc.addressLine1 ||
    current.provinceId !== initialLoc.provinceId ||
    current.districtId !== initialLoc.districtId ||
    current.wardCode !== initialLoc.wardCode
  );
}

export function formatPickupSummary({
  contactName,
  phone,
  addressLine1,
  wardName,
  districtName,
  provinceName,
}: {
  contactName: string;
  phone: string;
  addressLine1: string;
  wardName: string;
  districtName: string;
  provinceName: string;
}) {
  const contactLine = [contactName.trim(), phone.trim()]
    .filter(Boolean)
    .join(' · ');
  const streetLine = addressLine1.trim();
  const areaLine = [wardName, districtName, provinceName]
    .filter(Boolean)
    .join(', ');
  return {
    contactLine,
    streetLine,
    areaLine,
    isEmpty: !contactLine && !streetLine && !areaLine,
  };
}

const GHN_CONNECT_LABELS: Record<string, string> = {
  STALE: 'Update GHN connection',
  UNKNOWN: 'Retry GHN connection',
};

export function getGhnConnectLabel(
  connecting: boolean,
  syncStatus?: string | null,
): string {
  if (connecting) return 'Connecting…';
  return (syncStatus && GHN_CONNECT_LABELS[syncStatus]) || 'Connect GHN';
}
