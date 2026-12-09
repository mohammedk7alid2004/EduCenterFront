export function formatTimeValue(value: string): string {
  if (!value) return '';
  const parts = value.split(':');
  if (parts.length < 2) return value;
  const hour24 = Number(parts[0]);
  const minute = Number(parts[1]);
  if (Number.isNaN(hour24) || Number.isNaN(minute)) return value;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

export function formatTimeRange(startTime: string, endTime: string): string {
  const start = formatTimeValue(startTime);
  const end = formatTimeValue(endTime);
  if (!start && !end) return '';
  return start && end ? `${start} - ${end}` : start || end;
}

/** Groups run on a fixed set of weekdays, so the table shows them as one range. */
export function formatDays(days: number[], dayName: (day: number) => string): string {
  const names = (days ?? []).map((day) => dayName(day));
  if (names.length <= 1) return names.join('');
  return names.length === 2 ? names.join(' - ') : names.join(', ');
}
