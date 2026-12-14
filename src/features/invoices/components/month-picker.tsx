import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/shared/components';

export interface MonthPickerProps {
  id?: string;
  label?: string;
  /** yyyy-mm, or empty when nothing is chosen. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  requiredAsterisk?: boolean;
  disabled?: boolean;
  /** Opens the panel straight away; used by the component's preview. */
  defaultOpen?: boolean;
}

function parseMonth(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11) return null;
  return new Date(year, month, 1);
}

function toMonthValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** Picks a month and a year only, drawn the same way as the date field beside it. */
export function MonthPicker({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  requiredAsterisk,
  disabled,
  defaultOpen = false,
}: MonthPickerProps): JSX.Element {
  const { t, i18n } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const [viewYear, setViewYear] = useState(() => (parseMonth(value) ?? new Date()).getFullYear());
  const locale = i18n.language.startsWith('ar') ? 'ar' : 'en-US';

  const monthNames = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) =>
        new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2024, index, 1)),
      ),
    [locale],
  );

  const displayValue = useMemo(() => {
    const parsed = parseMonth(value);
    return parsed
      ? new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(parsed)
      : '';
  }, [value, locale]);

  const place = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = 256;
    const height = 292;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= height + 8
        ? rect.bottom + 8
        : Math.max(8, rect.top - height - 8);
    const isRtl = document.documentElement.dir === 'rtl' || i18n.language.startsWith('ar');
    const desiredLeft = isRtl ? rect.right - width : rect.left;
    const left = Math.min(Math.max(8, desiredLeft), Math.max(8, window.innerWidth - width - 8));
    setCoords({ top, left });
  }, [i18n.language]);

  useEffect(() => {
    if (!open) return;
    place();
    const reposition = () => place();
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open, place]);

  function choose(monthIndex: number) {
    const chosen = new Date(viewYear, monthIndex, 1);
    onChange(toMonthValue(chosen));
    setOpen(false);
  }

  const selected = parseMonth(value);

  return (
    <div ref={rootRef} className="relative w-full text-start">
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-foreground">
          {label}
          {requiredAsterisk && <span className="ms-1 font-semibold text-danger">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        <button
          ref={triggerRef}
          id={inputId}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={Boolean(error)}
          onClick={() => setOpen((current) => !current)}
          className={`flex h-10 w-full items-center justify-between rounded-full border bg-card ps-4 pe-10 text-start text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-muted/60'
          }`}
        >
          <span className={displayValue ? 'text-foreground' : 'text-muted/60'}>
            <bdi>{displayValue || placeholder || t('invoices.selectMonth')}</bdi>
          </span>
        </button>
        <span className="pointer-events-none absolute end-3.5 flex items-center text-muted">
          <Icon name="calendar" className="size-5" />
        </span>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>}

      {open && (
        <div
          role="dialog"
          aria-label={label ?? t('invoices.selectMonth')}
          style={coords ? { top: `${coords.top}px`, left: `${coords.left}px` } : undefined}
          className={`${
            coords ? 'fixed' : 'absolute start-0 top-full mt-2'
          } z-50 w-64 overflow-hidden rounded-2xl border border-border bg-card p-3.5 shadow-2xl`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label={t('datePicker.previousYear')}
              onClick={() => setViewYear((year) => year - 1)}
              className="grid size-8 place-items-center rounded-lg text-foreground transition hover:bg-subtle"
            >
              <Icon name="chevronLeft" className="size-4 rtl:rotate-180" />
            </button>
            <span className="text-sm font-semibold text-foreground">{viewYear}</span>
            <button
              type="button"
              aria-label={t('datePicker.nextYear')}
              onClick={() => setViewYear((year) => year + 1)}
              className="grid size-8 place-items-center rounded-lg text-foreground transition hover:bg-subtle"
            >
              <Icon name="chevronRight" className="size-4 rtl:rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {monthNames.map((name, index) => {
              const isSelected =
                selected !== null &&
                selected.getFullYear() === viewYear &&
                selected.getMonth() === index;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => choose(index)}
                  className={`rounded-lg px-2 py-1.5 text-xs transition ${
                    isSelected
                      ? 'bg-iconSurface font-semibold text-primary'
                      : 'font-medium text-primary/80 hover:bg-subtle hover:text-primary'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
