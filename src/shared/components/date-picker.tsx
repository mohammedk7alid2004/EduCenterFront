import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './button';
import { Icon } from './icon';

export interface DatePickerProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  requiredAsterisk?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  minDate?: string;
}

interface PopoverCoords {
  top: number;
  left: number;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseIsoDate(value?: string): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date;
}

function formatDisplayDate(value?: string): string {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next;
}

function buildCalendarDays(viewMonth: Date): { date: Date; inMonth: boolean }[] {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const startDate = addDays(firstDay, -startOffset);
  return Array.from({ length: 42 }, (_, index) => {
    const cellDate = addDays(startDate, index);
    return {
      date: cellDate,
      inMonth: cellDate.getMonth() === month,
    };
  });
}

export function DatePicker({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  requiredAsterisk,
  disabled,
  clearable = false,
  minDate,
}: DatePickerProps): JSX.Element {
  const { t, i18n } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [draftDate, setDraftDate] = useState(value);
  const [viewMonth, setViewMonth] = useState<Date>(() => parseIsoDate(value) ?? new Date());
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const todayIso = useMemo(() => toIsoDate(today), [today]);

  const presets = useMemo(
    () => [
      { key: 'today', value: toIsoDate(today) },
      { key: 'yesterday', value: toIsoDate(addDays(today, -1)) },
      { key: 'thisWeek', value: toIsoDate(addDays(today, -today.getDay())) },
      { key: 'lastWeek', value: toIsoDate(addDays(today, -today.getDay() - 7)) },
      { key: 'thisMonth', value: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)) },
      {
        key: 'lastMonth',
        value: toIsoDate(new Date(today.getFullYear(), today.getMonth() - 1, 1)),
      },
      { key: 'thisYear', value: toIsoDate(new Date(today.getFullYear(), 0, 1)) },
      { key: 'lastYear', value: toIsoDate(new Date(today.getFullYear() - 1, 0, 1)) },
    ],
    [today],
  );

  const updatePopoverPosition = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) {
      setCoords(null);
      return;
    }
    const popoverWidth = Math.min(480, window.innerWidth - 16);
    const popoverHeight = 360;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= popoverHeight + 8 || spaceBelow >= rect.top
        ? Math.min(rect.bottom + 8, Math.max(8, window.innerHeight - popoverHeight - 8))
        : Math.max(8, rect.top - popoverHeight - 8);
    const isRtl = document.documentElement.dir === 'rtl' || i18n.language.startsWith('ar');
    const desiredLeft = isRtl ? rect.right - popoverWidth : rect.left;
    const left = Math.min(
      Math.max(8, desiredLeft),
      Math.max(8, window.innerWidth - popoverWidth - 8),
    );
    setCoords({ top, left });
  }, [i18n.language]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        onBlur?.();
      }
    };
    const handleReposition = () => updatePopoverPosition();

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, onBlur, updatePopoverPosition]);

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((current) => {
      const next = !current;
      if (next) {
        setDraftDate(value);
        const parsed = parseIsoDate(value) ?? parseIsoDate(minDate) ?? today;
        setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
        updatePopoverPosition();
      } else {
        onBlur?.();
      }
      return next;
    });
  };

  const weekdayLabels = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(i18n.language.startsWith('ar') ? 'ar' : 'en-US', {
      weekday: 'short',
    });
    const sunday = new Date(2025, 0, 5);
    return Array.from({ length: 7 }, (_, index) => formatter.format(addDays(sunday, index)));
  }, [i18n.language]);

  const monthYearLabel = useMemo(() => {
    return new Intl.DateTimeFormat(i18n.language.startsWith('ar') ? 'ar' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(viewMonth);
  }, [viewMonth, i18n.language]);

  const cells = useMemo(() => buildCalendarDays(viewMonth), [viewMonth]);
  const displayValue = formatDisplayDate(value);
  const draftDisplay = formatDisplayDate(draftDate);

  const selectPreset = (presetIso: string) => {
    if (minDate && presetIso < minDate) return;
    setDraftDate(presetIso);
    const parsed = parseIsoDate(presetIso);
    if (parsed) setViewMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
  };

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
          aria-describedby={error ? `${inputId}-hint` : undefined}
          onClick={toggleOpen}
          className={`flex h-10 w-full items-center justify-between rounded-full border bg-card ps-4 ${
            clearable && value && !disabled ? 'pe-16' : 'pe-10'
          } text-start text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50 ${
            error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-muted/60'
          }`}
        >
          <span className={displayValue ? 'text-foreground' : 'text-muted/60'}>
            <bdi>{displayValue || placeholder || t('datePicker.placeholder')}</bdi>
          </span>
        </button>
        {clearable && value && !disabled && (
          <button
            type="button"
            aria-label={t('datePicker.clear')}
            onClick={(event) => {
              event.stopPropagation();
              onChange('');
            }}
            className="absolute end-9 grid size-5 place-items-center rounded-full text-muted transition hover:bg-muted/20 hover:text-foreground"
          >
            <Icon name="close" className="size-3.5" />
          </button>
        )}
        <span className="pointer-events-none absolute end-3.5 flex items-center text-muted">
          <Icon name="calendar" className="size-5" />
        </span>
      </div>
      {error && (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={label ?? t('datePicker.open')}
          style={coords ? { top: `${coords.top}px`, left: `${coords.left}px` } : undefined}
          className={`${
            coords ? 'fixed' : 'absolute start-0 top-full mt-2'
          } z-50 w-[min(480px,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl`}
        >
          <div className="flex flex-col sm:flex-row">
            <div className="flex flex-wrap gap-1 border-b border-border p-3 sm:w-36 sm:flex-col sm:border-b-0 sm:border-e">
              {presets.map((preset) => {
                const isDisabledPreset = Boolean(minDate && preset.value < minDate);
                const isSelectedPreset = draftDate === preset.value;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    disabled={isDisabledPreset}
                    onClick={() => selectPreset(preset.value)}
                    className={`rounded-lg px-2.5 py-1.5 text-start text-xs transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSelectedPreset
                        ? 'bg-iconSurface font-semibold text-primary'
                        : 'font-medium text-primary/80 hover:bg-subtle hover:text-primary'
                    }`}
                  >
                    {t(`datePicker.presets.${preset.key}`)}
                  </button>
                );
              })}
              {clearable && (
                <button
                  type="button"
                  onClick={() => setDraftDate('')}
                  className="rounded-lg px-2.5 py-1.5 text-start text-xs font-medium text-muted transition hover:bg-subtle hover:text-foreground"
                >
                  {t('datePicker.clear')}
                </button>
              )}
            </div>

            <div className="flex-1 p-3.5">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  aria-label={t('datePicker.previousMonth')}
                  onClick={() =>
                    setViewMonth(
                      (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
                    )
                  }
                  className="grid size-8 place-items-center rounded-lg text-foreground transition hover:bg-subtle"
                >
                  <Icon name="chevronLeft" className="size-4 rtl:rotate-180" />
                </button>
                <span className="text-sm font-semibold text-foreground">{monthYearLabel}</span>
                <button
                  type="button"
                  aria-label={t('datePicker.nextMonth')}
                  onClick={() =>
                    setViewMonth(
                      (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
                    )
                  }
                  className="grid size-8 place-items-center rounded-lg text-foreground transition hover:bg-subtle"
                >
                  <Icon name="chevronRight" className="size-4 rtl:rotate-180" />
                </button>
              </div>

              <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-medium uppercase text-muted">
                {weekdayLabels.map((day) => (
                  <span key={day} className="py-1">
                    {day}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
                {cells.map(({ date, inMonth }) => {
                  const iso = toIsoDate(date);
                  const isDisabledDay = Boolean(minDate && iso < minDate);
                  const isSelected = draftDate === iso;
                  const isToday = todayIso === iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={isDisabledDay}
                      onClick={() => {
                        setDraftDate(iso);
                        if (!inMonth) {
                          setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                        }
                      }}
                      className={`mx-auto grid size-8 place-items-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-35 ${
                        isSelected
                          ? 'bg-primary font-semibold text-card'
                          : isToday
                            ? 'font-semibold text-primary ring-1 ring-primary/40 hover:bg-primary/10'
                            : inMonth
                              ? 'text-foreground hover:bg-subtle'
                              : 'text-muted/60 hover:bg-subtle'
                      }`}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-3.5 py-2.5">
            <span className="rounded-lg border border-border px-2.5 py-1 text-xs text-foreground">
              <bdi>{draftDisplay || t('datePicker.placeholder')}</bdi>
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setOpen(false);
                  onBlur?.();
                }}
                className="h-8 rounded-xl border border-primary/40 px-3 text-xs text-primary"
              >
                {t('common.cancel')}
                <Icon name="close" className="size-3.5" />
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onChange(draftDate);
                  setOpen(false);
                  onBlur?.();
                }}
                className="h-8 rounded-xl px-3.5 text-xs"
              >
                {t('datePicker.apply')}
                <Icon name="checkCircle" className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
