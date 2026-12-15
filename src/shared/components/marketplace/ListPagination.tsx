'use client';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
} from '@/shared/components/ui/pagination';
import { getPageNumbers } from '@/shared/utils/pagination';

export function ListPagination({
  page,
  totalPages,
  hasNext,
  limit,
  limitOptions = [10, 20, 50],
  isFetching = false,
  onPageChange,
  onLimitChange,
  className = 'pt-6',
}: {
  page: number;
  totalPages?: number;
  hasNext?: boolean;
  limit?: number;
  limitOptions?: number[];
  isFetching?: boolean;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
  className?: string;
}) {
  const showLimitSelector = Boolean(onLimitChange && limit !== undefined);
  const canGoNext =
    totalPages !== undefined ? page < totalPages : Boolean(hasNext);
  const pageItems =
    totalPages !== undefined
      ? getPageNumbers(page, Math.max(1, totalPages))
      : null;

  return (
    <Pagination
      className={`${showLimitSelector ? '' : 'md:justify-end'} ${className}`.trim()}
    >
      {showLimitSelector && onLimitChange && limit !== undefined && (
        <PaginationPageSize
          value={limit}
          options={limitOptions}
          onChange={onLimitChange}
        />
      )}
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            aria-label="Previous"
            disabled={page <= 1 || isFetching}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          />
        </PaginationItem>

        {pageItems ? (
          pageItems.map((item, idx) => (
            <PaginationItem key={idx}>
              {item === 'ellipsis' ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  isActive={page === item}
                  disabled={isFetching}
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </PaginationLink>
              )}
            </PaginationItem>
          ))
        ) : (
          <>
            {page > 1 && (
              <PaginationItem>
                <PaginationLink
                  disabled={isFetching}
                  onClick={() => onPageChange(1)}
                >
                  1
                </PaginationLink>
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationLink isActive aria-label="Current page">
                {page}
              </PaginationLink>
            </PaginationItem>
            {canGoNext && (
              <PaginationItem>
                <PaginationLink
                  disabled={isFetching}
                  onClick={() => onPageChange(page + 1)}
                >
                  {page + 1}
                </PaginationLink>
              </PaginationItem>
            )}
          </>
        )}

        <PaginationItem>
          <PaginationNext
            aria-label="Next"
            disabled={!canGoNext || isFetching}
            onClick={() => onPageChange(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
