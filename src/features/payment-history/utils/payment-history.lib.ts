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

export function getPaidPillClasses(status: number, paidAmount: number, basicPrice: number): string {
  if (status === PAYMENT_STATUS.partially || (paidAmount > 0 && paidAmount < basicPrice)) {
    return 'border-info bg-info/10 text-info';
  }
  return 'border-primary/40 bg-primary/10 text-primary';
}

export function getPaymentStatusClasses(status: number): string {
  switch (status) {
    case PAYMENT_STATUS.paid:
      return 'border-success bg-success/10 text-success';
    case PAYMENT_STATUS.partially:
      return 'border-info bg-info/10 text-info';
    case PAYMENT_STATUS.exempt:
      return 'border-primary/40 bg-primary/10 text-primary';
    default:
      return 'border-danger/40 bg-danger/10 text-danger';
  }
}
