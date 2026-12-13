'use client';

import { useState } from 'react';

import { cn } from 'cn';

const SIZE_CLASSES = {
  xs: 'size-4 text-[9px] font-bold',
  sm: 'size-8 text-xs font-bold',
  md: 'size-11 text-base font-semibold',
  lg: 'size-14 text-base font-bold',
  xl: 'size-20 text-2xl font-semibold',
} as const;

function getShopInitials(name: string, singleChar: boolean) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (singleChar) return (words[0]?.[0] ?? 'S').toUpperCase();
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return (name.trim().slice(0, 2) || 'RW').toUpperCase();
}

const VARIANT_CLASSES = {
  dark: 'bg-rewear-text text-rewear-accent',
  light: 'bg-white text-rewear-text',
} as const;

export function ShopAvatar({
  name,
  logoUrl,
  size = 'md',
  variant = 'dark',
  alt,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  size?: keyof typeof SIZE_CLASSES;
  variant?: keyof typeof VARIANT_CLASSES;
  alt?: string;
  className?: string;
}) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
  const activeLogoUrl = logoUrl && failedLogoUrl !== logoUrl ? logoUrl : null;

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
    >
      {activeLogoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeLogoUrl}
          alt={alt ?? name}
          className="size-full object-cover"
          onError={() => setFailedLogoUrl(activeLogoUrl)}
        />
      ) : (
        <span>{getShopInitials(name, size === 'xs')}</span>
      )}
    </span>
  );
}
