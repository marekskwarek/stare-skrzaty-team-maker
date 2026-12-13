import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  /** Opcjonalne ukrycie drugorzędnej kolumny na ekranach mobilnych (< md) */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyExtractor: (row: T) => string;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  extraFilters?: ReactNode;
  defaultSortKey?: string;
  defaultSortDir?: 'asc' | 'desc';
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

/**
 * Generyczna tabela danych z filtrowaniem, sortowaniem i pełnym RWD (Stitch Design System).
 */
export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  searchPlaceholder = 'Szukaj...',
  searchFilter,
  extraFilters,
  defaultSortKey,
  defaultSortDir = 'desc',
  emptyMessage = 'Brak danych do wyświetlenia.',
  onRowClick,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey ?? null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSortDir);

  const filteredAndSorted = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const filtered =
      trimmed && searchFilter ? data.filter((row) => searchFilter(row, trimmed)) : data;

    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filtered;

    const getVal = col.sortValue;
    return [...filtered].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      let cmp = 0;
      if (typeof va === 'number' && typeof vb === 'number') {
        cmp = va - vb;
      } else {
        cmp = String(va).localeCompare(String(vb), 'pl', { sensitivity: 'base' });
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, query, searchFilter, sortKey, sortDir, columns]);

  const handleSort = (col: ColumnDef<T>) => {
    if (!col.sortValue) return;
    if (sortKey === col.key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(col.key);
      setSortDir('desc');
    }
  };

  return (
    <div className="space-y-4">
      {(searchFilter || extraFilters) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {searchFilter && (
            <div className="relative flex-1 w-full sm:max-w-md">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="min-h-[44px] sm:min-h-[40px] w-full pl-10 pr-3.5 py-2 text-sm rounded-lg border border-outline-variant/60 dark:border-outline-variant/50 bg-surface-lowest dark:bg-surface-lowest text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          )}
          {extraFilters && (
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
              {extraFilters}
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-outline-variant/60 dark:border-outline-variant/45 bg-surface-lowest dark:bg-surface-low overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-outline-variant/50 dark:border-outline-variant/40 bg-surface-container/70 dark:bg-surface-lowest/70 text-[11px] uppercase tracking-wider text-muted-foreground">
                {columns.map((col) => {
                  const sortable = Boolean(col.sortValue);
                  const active = sortKey === col.key;
                  const alignClass =
                    col.align === 'right'
                      ? 'text-right justify-end'
                      : col.align === 'center'
                        ? 'text-center justify-center'
                        : 'text-left justify-start';
                  const responsiveClass = col.hideOnMobile ? 'hidden md:table-cell' : '';

                  return (
                    <th
                      key={col.key}
                      className={`py-3 px-4 font-bold ${responsiveClass} ${col.className ?? ''}`}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className={`inline-flex items-center gap-1.5 hover:text-primary transition-colors w-full ${
                            active ? 'text-primary' : ''
                          } ${alignClass}`}
                        >
                          <span>{col.label}</span>
                          {active ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-primary shrink-0" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-primary shrink-0" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3.5 h-3.5 opacity-40 shrink-0" />
                          )}
                        </button>
                      ) : (
                        <div className={`flex items-center ${alignClass}`}>{col.label}</div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/35 dark:divide-outline-variant/30">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-center text-muted-foreground">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((row) => (
                  <tr
                    key={keyExtractor(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`hover:bg-primary/5 dark:hover:bg-surface-container/70 transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    }`}
                  >
                    {columns.map((col) => {
                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left';
                      const responsiveClass = col.hideOnMobile ? 'hidden md:table-cell' : '';
                      return (
                        <td
                          key={col.key}
                          className={`py-3 px-4 text-foreground tabular-nums ${alignClass} ${responsiveClass} ${col.className ?? ''}`}
                        >
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
