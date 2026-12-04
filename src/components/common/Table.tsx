import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { TableLoader } from './Loader';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  actions?: (row: T) => React.ReactNode;
  actionsHeader?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyTitle = 'No records available',
  emptyDescription,
  emptyAction,
  actions,
  actionsHeader = 'Actions',
  pageSize,
  onRowClick,
  className = '',
}: TableProps<T>) {
  const [page, setPage] = useState(1);

  const totalPages = pageSize ? Math.max(1, Math.ceil(data.length / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);

  const visibleData = useMemo(() => {
    if (!pageSize) return data;
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, pageSize, safePage]);

  if (loading) {
    return <TableLoader columns={columns.length + (actions ? 1 : 0)} />;
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className={`w-full bg-white border border-[#E5E7EB] rounded-xl overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F7F7F5] text-xs text-[#6B7280]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-3.5 sm:px-4 font-medium whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.header}
                </th>
              ))}
              {actions && <th className="py-3 px-3.5 sm:px-4 font-medium text-right whitespace-nowrap">{actionsHeader}</th>}
            </tr>
          </thead>
          <tbody>
            {visibleData.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`border-b border-[#E5E7EB] last:border-b-0 ${
                  onRowClick ? 'cursor-pointer hover:bg-[#F7F7F5]/60' : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-3 sm:py-3.5 px-3.5 sm:px-4 ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${col.className || ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
                {actions && (
                  <td
                    className="py-3 sm:py-3.5 px-3.5 sm:px-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-2">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageSize && totalPages > 1 && (
        <div className="px-3.5 sm:px-4 py-3 border-t border-[#E5E7EB] bg-[#F7F7F5] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 text-xs text-[#6B7280]">
          <span className="tabular-nums">
            Page {safePage} of {totalPages} · {data.length} total
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="small"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              icon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Prev
            </Button>
            <Button
              variant="outline"
              size="small"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              icon={<ChevronRight className="w-3.5 h-3.5" />}
              iconPosition="right"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
