import { INVOICE_CURRENCY, INVOICE_PARTY, INVOICE_REPETITION } from '../constants/invoices.constants';

export const repetitionLabels = {
  [INVOICE_REPETITION.group]: 'invoices.repetitions.group',
  [INVOICE_REPETITION.daily]: 'invoices.repetitions.daily',
  [INVOICE_REPETITION.monthly]: 'invoices.repetitions.monthly',
} as const;

export const partyLabels = {
  [INVOICE_PARTY.center]: 'invoices.parties.center',
  [INVOICE_PARTY.teacher]: 'invoices.parties.teacher',
} as const;

/** Invoices print day/month/year, the way the center reads dates. */
export function formatInvoiceDate(value: string) {
  const [date] = value.split('T');
  const [year, month, day] = date.split('-');
  if (!year || !month || !day) return value;
  // Keep the date left-to-right inside Arabic text.
  return `\u2066${day}/${month}/${year}\u2069`;
}

/** A month is picked as yyyy-mm and the invoice covers its first to its last day. */
export function invoiceMonthRange(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return null;
  const iso = (date: Date) => date.toISOString().slice(0, 10);
  return {
    from: iso(new Date(Date.UTC(year, monthNumber - 1, 1))),
    to: iso(new Date(Date.UTC(year, monthNumber, 0))),
  };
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

export function formatInvoiceAmount(amount: number, language: string) {
  return `\u2066${new Intl.NumberFormat(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)} ${INVOICE_CURRENCY}\u2069`;
}

export function formatInvoicePercent(value: number, language: string) {
  return `${new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(value)}%`;
}
