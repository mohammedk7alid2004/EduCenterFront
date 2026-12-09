import { Fragment, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './button';
import { Icon } from './icon';

export interface Column<T> {
  id: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
}
interface DataTableProps<T extends { id: string }> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  startIndex?: number;
  className?: string;
  /** Tighter horizontal cell padding, for tables with many columns. */
  compact?: boolean;
  onDeleteSelected?: (ids: string[]) => void;
  pending?: boolean;
  renderExpanded?: (row: T) => ReactNode;
  expandedRowId?: string | null;
  onToggleExpanded?: (id: string) => void;
  expandLabel?: (row: T) => string;
}
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  startIndex = 0,
  className = '',
  compact = false,
  onDeleteSelected,
  pending,
  renderExpanded,
  expandedRowId,
  onToggleExpanded,
  expandLabel,
}: DataTableProps<T>): JSX.Element {
  const { t } = useTranslation();
  const [selection, setSelection] = useState<string[]>([]);
  const selected = selection.filter((id) => rows.some((row) => row.id === id));
  const allSelected = rows.length > 0 && selected.length === rows.length;
  return (
    <div className={className}>
      {selected.length > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-xl bg-primary/5 px-4 py-2 text-sm">
          <span>{t('common.selected', { count: selected.length })}</span>
          {onDeleteSelected && (
            <Button variant="danger" disabled={pending} onClick={() => onDeleteSelected(selected)}>
              <Icon name="trash" className="size-4" />
              {t('common.deleteSelected')}
            </Button>
          )}
        </div>
      )}
      <div className="overflow-auto rounded-t-[14px] border border-border lg:max-h-[calc(100dvh-23rem)] [container-type:inline-size]">
        <table className="w-full min-w-full table-auto border-collapse whitespace-nowrap text-start text-sm">
          <thead className="sticky top-0 z-10 bg-table text-tableHeading shadow-[inset_0_-1px_0_rgb(var(--color-border))]">
            <tr>
              {renderExpanded && (
                <th className="w-12">
                  <span className="sr-only">{t('common.details')}</span>
                </th>
              )}
              <th className="w-12 px-3 py-[18px]">
                <input
                  type="checkbox"
                  aria-label={t('common.selectAll')}
                  checked={allSelected}
                  ref={(element) => {
                    if (element) element.indeterminate = selected.length > 0 && !allSelected;
                  }}
                  onChange={() => setSelection(allSelected ? [] : rows.map((row) => row.id))}
                  className="design-checkbox size-[18px] shrink-0 cursor-pointer appearance-none rounded-[5px] border-2 border-tableHeading/80 bg-transparent checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className={`h-[60px] py-[18px] text-start font-semibold ${compact ? 'px-3' : 'px-4'} ${column.headerClassName ?? ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {!rows.length && (
              <tr>
                <td
                  colSpan={columns.length + 1 + (renderExpanded ? 1 : 0)}
                  className="px-4 py-16 text-center text-sm text-muted"
                >
                  {t('common.empty')}
                </td>
              </tr>
            )}
            {rows.map((row, index) => (
              <Fragment key={row.id}>
                <tr className="h-[66px] transition hover:bg-primary/[0.025]">
                  {renderExpanded && (
                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        aria-label={expandLabel?.(row) ?? t('common.details')}
                        aria-expanded={expandedRowId === row.id}
                        aria-controls={expandedRowId === row.id ? `expanded-${row.id}` : undefined}
                        onClick={() => onToggleExpanded?.(row.id)}
                        className={`grid size-8 place-items-center rounded-lg border border-primary ${expandedRowId === row.id ? 'bg-primary text-card' : 'text-primary hover:bg-primary/10'}`}
                      >
                        <Icon
                          name={expandedRowId === row.id ? 'chevronDown' : 'chevronRight'}
                          className={`size-4 ${expandedRowId === row.id ? '' : 'rtl:rotate-180'}`}
                        />
                      </button>
                    </td>
                  )}
                  <td className="px-3 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={t('common.selectRow', { id: row.id })}
                      checked={selected.includes(row.id)}
                      onChange={() =>
                        setSelection(
                          selected.includes(row.id)
                            ? selected.filter((id) => id !== row.id)
                            : [...selected, row.id],
                        )
                      }
                      className="design-checkbox size-[18px] shrink-0 cursor-pointer appearance-none rounded-[5px] border-2 border-tableHeading/80 bg-transparent checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </td>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={`py-3.5 align-middle ${compact ? 'px-3' : 'px-4'} ${column.className ?? ''}`}
                    >
                      {column.cell(row, startIndex + index)}
                    </td>
                  ))}
                </tr>
                {renderExpanded && expandedRowId === row.id && (
                  <tr id={`expanded-${row.id}`}>
                    <td
                      colSpan={columns.length + 2}
                      className="border-y border-primary/40 bg-card p-6 whitespace-normal"
                    >
                      <div className="w-[calc(100cqw-3rem)]">{renderExpanded(row)}</div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
