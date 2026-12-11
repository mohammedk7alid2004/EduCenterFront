import type { FeeTypeValue } from '@/features/payment-history';
import type { ListFilters } from '@/shared/types';
import type { INVOICE_REPETITION } from '../constants/invoices.constants';

export type InvoiceRepetition = (typeof INVOICE_REPETITION)[keyof typeof INVOICE_REPETITION];

export interface InvoiceSummary {
  id: string;
  number: string;
  createdAt: string;
  fromDate: string;
  toDate: string;
  repetition: InvoiceRepetition;
  total: number;
}

export interface InvoiceDetails {
  invoice: InvoiceSummary;
  breakdown: {
    issuedBy: string | null;
    groupName: string | null;
    weekdays: number[];
    groupCount: number;
    attending: number;
    absent: number;
    excused: number;
    /** case: 1 full payment, 2 fully exempt, 3 partially exempt; null on older invoices. */
    fees: { feeType: FeeTypeValue; studentCount: number; amount: number; case?: number | null }[];
    centerPercentage: number | null;
    centerAmount: number | null;
    /** The invoice design prints both names and a reference; the API does not send them yet. */
    superAdmin?: string | null;
    reference?: string | null;
  };
}

export interface InvoiceFilters extends ListFilters {
  repetition?: InvoiceRepetition;
}

export interface CreateInvoicePayload {
  requestId: string;
  fromDate: string;
  toDate: string;
  repetition: InvoiceRepetition;
  groupId?: string;
  weekdays?: number[];
}
