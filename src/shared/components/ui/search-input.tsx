import * as React from 'react';

import { cn } from 'cn';
import { Search } from 'lucide-react';

interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  type?: 'search' | 'text';
  wrapperClassName?: string;
}

export function SearchInput({
  type = 'search',
  wrapperClassName,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div
      className={cn(
        'bg-rewear-soft border-rewear-border focus-within:border-rewear-text flex h-11 w-full max-w-md items-center gap-2 border px-3.5 transition',
        wrapperClassName,
      )}
    >
      <Search
        size={16}
        className="text-rewear-muted shrink-0"
        aria-hidden="true"
      />
      <input
        type={type}
        className={cn(
          'text-rewear-text placeholder:text-rewear-muted w-full bg-transparent text-sm outline-none',
          className,
        )}
        {...props}
      />
    </div>
  );
}
