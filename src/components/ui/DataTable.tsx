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
 * Generyczna tabela w stylu transmisji UEFA z responsywnym przewijaniem, filtrowaniem i sortowaniem.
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
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="min-h-[44px] sm:min-h-[40px] w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 text-foreground placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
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

      <div className="rounded-xl border border-[#CBD5E1] dark:border-[#1E2E68] bg-white dark:bg-[#0B1333]/85 dark:backdrop-blur-md shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b border-[#CBD5E1] dark:border-[#1E2E68] bg-slate-100/90 dark:bg-[#050A1F]/65 text-xs uppercase tracking-wider text-muted-foreground">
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
                      className={`py-2.5 px-4 font-heading font-bold ${responsiveClass} ${col.className ?? ''}`}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          className={`inline-flex items-center gap-1.5 hover:text-[#1D4ED8] dark:hover:text-[#38BDF8] transition-colors w-full ${
                            active ? 'text-[#1D4ED8] dark:text-[#38BDF8]' : ''
                          } ${alignClass}`}
                        >
                          <span>{col.label}</span>
                          {active ? (
                            sortDir === 'asc' ? (
                              <ArrowUp className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8] shrink-0" />
                            ) : (
                              <ArrowDown className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8] shrink-0" />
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
            <tbody className="divide-y divide-slate-200/80 dark:divide-[#1E2E68]/70">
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
                    className={`hover:bg-blue-500/10 transition-colors ${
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
                          className={`py-2.5 px-4 text-foreground tabular-nums ${alignClass} ${responsiveClass} ${col.className ?? ''}`}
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
