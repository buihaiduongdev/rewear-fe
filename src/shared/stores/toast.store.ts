'use client';

import type { ReactNode } from 'react';

import { TOAST_DURATION_MS } from '@/shared/constants/toast';
import { playSound } from '@/shared/utils/sound.util';
import { create } from 'zustand';

type TToastType = 'success' | 'error' | 'info';

export type TToast = {
  id: string;
  createdAt: number;
  title: string;
  description?: string;
  durationMs: number;
  type: TToastType;
  meta?: string;
  thumbnail?: ReactNode;
  href?: string;
  actionLabel?: string;
  onAction?: () => void;
};

type TToastStore = {
  toasts: TToast[];
  addToast: (
    toast: Omit<TToast, 'id' | 'createdAt' | 'durationMs'> & {
      durationMs?: number;
    },
  ) => string;
  removeToast: (id: string) => void;
};

let nextToastId = 0;

export const useToastStore = create<TToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const duplicate = useToastStore
      .getState()
      .toasts.some(
        (current) =>
          current.type === toast.type &&
          current.title === toast.title &&
          current.description === toast.description,
      );

    if (duplicate) return '';

    if (toast.type === 'success' || toast.type === 'error') {
      playSound(toast.type);
    }

    const id = `toast-${++nextToastId}`;

    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id,
          createdAt: Date.now(),
          durationMs: toast.durationMs ?? TOAST_DURATION_MS.DEFAULT,
          ...toast,
        },
      ],
    }));

    return id;
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));
