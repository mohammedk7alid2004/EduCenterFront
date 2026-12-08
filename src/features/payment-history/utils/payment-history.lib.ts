import { PAYMENT_STATUS } from '../constants';
import type { PaymentLocalizedText } from '../types';

export function paymentLocalizedName(
  value: PaymentLocalizedText | null | undefined,
  language: string,
): string {
  if (!value) return '';
  const ar = value.ar ?? value.AR ?? '';
  const en = value.en ?? value.EN ?? '';
  return language.startsWith('ar') ? ar || en : en || ar;
}

export function formatCurrencyEgp(amount: number, currencyLabel: string): string {
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${formatted} ${currencyLabel}`;
}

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
  if (!startTime && !endTime) return '';
  const start = formatTimeValue(startTime);
  const end = formatTimeValue(endTime);
  return start && end ? `${start} - ${end}` : start || end;
}

const STATUS_PILL_CLASSES: Record<number, string> = {
  [PAYMENT_STATUS.paid]: 'border-success bg-success/10 text-success',
  [PAYMENT_STATUS.partially]: 'border-info bg-info/10 text-info',
  [PAYMENT_STATUS.unpaid]: 'border-danger bg-danger/10 text-danger',
  [PAYMENT_STATUS.exempt]: 'border-primary/40 bg-primary/10 text-primary',
  [PAYMENT_STATUS.late]: 'border-warning bg-warning/10 text-warning',
};

export function getPaymentStatusClasses(status: number): string {
  return STATUS_PILL_CLASSES[status] ?? STATUS_PILL_CLASSES[PAYMENT_STATUS.unpaid];
}

export function getPaidPillClasses(status: number, paidAmount: number, basicPrice: number): string {
  if (STATUS_PILL_CLASSES[status]) return STATUS_PILL_CLASSES[status];
  if (paidAmount >= basicPrice && basicPrice > 0) return STATUS_PILL_CLASSES[PAYMENT_STATUS.paid];
  if (paidAmount > 0) return STATUS_PILL_CLASSES[PAYMENT_STATUS.partially];
  return STATUS_PILL_CLASSES[PAYMENT_STATUS.unpaid];
}
