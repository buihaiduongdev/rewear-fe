const SOUND_MUTE_STORAGE_KEY = 'rewear_sound_muted';

const SOUND_PRESETS = {
  notify: [
    0.35,
    undefined,
    880,
    0.01,
    0.06,
    0.14,
    undefined,
    1.2,
    undefined,
    undefined,
    220,
    0.04,
  ],
  cart: [0.3, undefined, 520, 0.01, 0.04, 0.08, undefined, 1.4, 8],
  remove: [0.25, undefined, 320, 0.01, 0.04, 0.09, undefined, 1.5, -8],
  wishlist: [
    0.28,
    undefined,
    740,
    0.01,
    0.05,
    0.12,
    undefined,
    1.1,
    undefined,
    undefined,
    180,
    0.04,
  ],
  message: [0.25, undefined, 620, 0.005, 0.03, 0.07, undefined, 1.6, 12],
  copy: [0.2, undefined, 1100, 0.005, 0.02, 0.04, undefined, 1.2],
  success: [
    0.3,
    undefined,
    660,
    0.01,
    0.08,
    0.18,
    undefined,
    1.1,
    undefined,
    undefined,
    330,
    0.05,
  ],
  error: [0.3, undefined, 220, 0.01, 0.08, 0.16, 1, 1.5, -5],
} as const satisfies Record<string, readonly (number | undefined)[]>;

export type SoundName = keyof typeof SOUND_PRESETS;

let zzfxPromise: Promise<typeof import('zzfx')> | null = null;

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (muted) {
      window.localStorage.setItem(SOUND_MUTE_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(SOUND_MUTE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function playSound(name: SoundName): void {
  if (
    typeof window === 'undefined' ||
    typeof AudioContext === 'undefined' ||
    isSoundMuted()
  ) {
    return;
  }
  zzfxPromise ??= import('zzfx');
  void zzfxPromise
    .then(({ zzfx }) => {
      zzfx(...SOUND_PRESETS[name]);
    })
    .catch(() => {
      // Ignore autoplay restrictions before the first user interaction
    });
}
