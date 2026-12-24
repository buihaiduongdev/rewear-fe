'use client';

import { create } from 'zustand';

const GUEST_CART_STORAGE_KEY = 'rewear_guest_cart';

function readStorage(): string[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && id.length > 0))];
  } catch {
    return [];
  }
}

function writeStorage(productIds: string[]) {
  try {
    if (productIds.length === 0) {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        GUEST_CART_STORAGE_KEY,
        JSON.stringify(productIds),
      );
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

type TGuestCartStore = {
  productIds: string[];
  hydrated: boolean;
  hydrate: () => void;
  add: (productId: string) => boolean;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useGuestCartStore = create<TGuestCartStore>((set, get) => ({
  productIds: [],
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    set({ productIds: readStorage(), hydrated: true });
  },
  add: (productId) => {
    const current = get().productIds;
    if (current.includes(productId)) return false;
    const next = [...current, productId];
    writeStorage(next);
    set({ productIds: next, hydrated: true });
    return true;
  },
  remove: (productId) => {
    const next = get().productIds.filter((id) => id !== productId);
    writeStorage(next);
    set({ productIds: next, hydrated: true });
  },
  clear: () => {
    writeStorage([]);
    set({ productIds: [], hydrated: true });
  },
}));
