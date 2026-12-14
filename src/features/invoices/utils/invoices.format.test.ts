import { describe, expect, it } from 'vitest';
import { invoiceMonthRange } from './invoices.format';

describe('invoiceMonthRange', () => {
  it('covers the whole month a monthly invoice is made for', () => {
    expect(invoiceMonthRange('2026-03')).toEqual({ from: '2026-03-01', to: '2026-03-31' });
    expect(invoiceMonthRange('2026-02')).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(invoiceMonthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(invoiceMonthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });

  it('returns nothing until a month is chosen', () => {
    expect(invoiceMonthRange('')).toBeNull();
  });
});
