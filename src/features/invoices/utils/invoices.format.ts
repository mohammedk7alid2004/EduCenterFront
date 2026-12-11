import { INVOICE_CURRENCY, INVOICE_REPETITION } from '../constants/invoices.constants';

export const repetitionLabels = {
  [INVOICE_REPETITION.group]: 'invoices.repetitions.group',
  [INVOICE_REPETITION.daily]: 'invoices.repetitions.daily',
  [INVOICE_REPETITION.monthly]: 'invoices.repetitions.monthly',
} as const;

export function formatInvoiceDate(value: string, language: string) {
  const [date] = value.split('T');
  return new Intl.DateTimeFormat(language, {
    dateStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(date));
}

export function formatInvoiceMoney(amount: number, language: string) {
  return new Intl.NumberFormat(language, {
    style: 'currency',
    currency: INVOICE_CURRENCY,
    currencyDisplay: 'code',
  }).format(amount);
}

export function formatInvoiceWeekday(day: number, language: string) {
  return new Intl.DateTimeFormat(language, { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, 0, 4 + day)),
  );
}
