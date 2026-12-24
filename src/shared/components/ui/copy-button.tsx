'use client';

import { useEffect, useState } from 'react';

import { playSound } from '@/shared/utils/sound.util';
import { cn } from 'cn';
import { Check, Copy } from 'lucide-react';

export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    void navigator.clipboard?.writeText(value).then(() => {
      playSound('copy');
      setCopied(true);
    });
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : `Copy ${label ?? value}`}
      title={copied ? 'Copied' : `Copy ${label ?? value}`}
      className={cn(
        'text-rewear-muted hover:text-rewear-text hover:bg-rewear-soft inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded transition',
        className,
      )}
    >
      {copied ? (
        <Check size={14} className="text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
    </button>
  );
}
