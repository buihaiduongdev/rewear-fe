'use client';

import * as React from 'react';

import { Button } from '@/shared/components/ui/button';
import { cn } from 'cn';

import { ListPagination } from './ListPagination';

type TableHeader = string | { label: string; className?: string };
type PaginationProps = React.ComponentProps<typeof ListPagination>;

function isPaginationProps(value: unknown): value is PaginationProps {
  return Boolean(
    value &&
    typeof value === 'object' &&
    !React.isValidElement(value) &&
    'page' in value &&
    'onPageChange' in value,
  );
}

export function WorkspaceTableShell({
  toolbar,
  headers,
  caption,
  isLoading = false,
  loadingText = 'Loading…',
  error = null,
  onRetry,
  isEmpty = false,
  emptyState,
  emptyText = 'No records found.',
  tableClassName = 'w-full text-left text-sm',
  children,
  pagination,
}: {
  toolbar?: React.ReactNode;
  headers: readonly TableHeader[];
  caption?: string;
  isLoading?: boolean;
  loadingText?: string;
  error?: string | null;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyState?: React.ReactNode;
  emptyText?: string;
  tableClassName?: string;
  children: React.ReactNode;
  pagination?: PaginationProps | React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {toolbar}
        </div>
      )}

      <div className="border-rewear-border overflow-hidden border bg-white">
        {isLoading ? (
          <p
            role="status"
            className="text-rewear-muted py-12 text-center text-sm"
          >
            {loadingText}
          </p>
        ) : error ? (
          <div role="alert" className="space-y-3 py-12 text-center text-sm">
            <p className="text-[#BA1A1A]">{error}</p>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        ) : isEmpty ? (
          (emptyState ?? (
            <p className="text-rewear-muted py-12 text-center text-sm">
              {emptyText}
            </p>
          ))
        ) : (
          <div className="overflow-x-auto">
            <table className={tableClassName}>
              {caption && (
                <caption className="text-rewear-muted px-4 py-3 text-left">
                  {caption}
                </caption>
              )}
              <thead className="border-rewear-border text-rewear-muted border-b bg-transparent text-sm font-semibold">
                <tr>
                  {headers.map((header) => {
                    const label =
                      typeof header === 'string' ? header : header.label;
                    const className =
                      typeof header === 'string' ? undefined : header.className;
                    return (
                      <th
                        key={label}
                        scope="col"
                        className={cn('px-4 py-3 font-semibold', className)}
                      >
                        {label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-rewear-border divide-y">
                {children}
              </tbody>
            </table>
          </div>
        )}

        {pagination &&
          (isPaginationProps(pagination) ? (
            <ListPagination
              className="border-rewear-border border-t px-4 py-3"
              {...pagination}
            />
          ) : (
            <div className="border-rewear-border border-t px-4 py-3">
              {pagination}
            </div>
          ))}
      </div>
    </div>
  );
}
