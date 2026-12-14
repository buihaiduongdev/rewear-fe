'use client';

import Link from 'next/link';

import { AddAddressDialog } from '@/modules/address';
import type { UserAddressControllerCreate201Data } from '@/shared/api/models';

type AddressOption = {
  id: string;
  recipientName: string;
  phone: string;
  addressLine: string;
};

export function CheckoutPreReserve({
  hasSelectedAddressObj,
  createPending,
  enabled,
  onAddressCreated,
  selectedAddress,
  addresses,
  onSelectAddress,
  hasAvailableItems,
  onReserve,
}: {
  hasSelectedAddressObj: boolean;
  createPending: boolean;
  enabled: boolean;
  onAddressCreated: (address: UserAddressControllerCreate201Data) => void;
  selectedAddress: string;
  addresses: AddressOption[];
  onSelectAddress: (id: string) => void;
  hasAvailableItems: boolean;
  onReserve: () => void;
}) {
  return (
    <div className="sr-only">
      {!hasSelectedAddressObj && <p>No delivery address saved.</p>}
      <AddAddressDialog
        disabled={createPending || !enabled}
        onCreated={onAddressCreated}
      />
      <select
        aria-label="Delivery address"
        value={selectedAddress}
        disabled={!addresses.length || createPending}
        onChange={(e) => onSelectAddress(e.target.value)}
      >
        {addresses.map((a) => (
          <option key={a.id} value={a.id}>
            {a.recipientName} ({a.phone}) · {a.addressLine}
          </option>
        ))}
      </select>
      <button
        disabled={
          !hasAvailableItems || !selectedAddress || createPending || !enabled
        }
        onClick={onReserve}
      >
        {createPending ? 'Reserving…' : 'Reserve items'}
      </button>
      <Link href="/cart">Back to cart</Link>
    </div>
  );
}
