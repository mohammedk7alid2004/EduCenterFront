import type { FeeTypeValue } from '@/features/payment-history';
import type { ListFilters } from '@/shared/types';
import type { INVOICE_PARTY, INVOICE_REPETITION } from '../constants/invoices.constants';

export type InvoiceRepetition = (typeof INVOICE_REPETITION)[keyof typeof INVOICE_REPETITION];
export type InvoiceParty = (typeof INVOICE_PARTY)[keyof typeof INVOICE_PARTY];

export interface InvoiceSummary {
  id: string;
  number: string;
  createdAt: string;
  fromDate: string;
  toDate: string;
  repetition: InvoiceRepetition;
  total: number;
  /** 1 the center's copy, 2 the teacher's own copy. */
  party: InvoiceParty;
  teacherId: string | null;
  teacherName: string | null;
}

/** One row of the center's daily/monthly table. */
export interface InvoiceTeacherRow {
  teacherName: string;
  groupCount: number;
  paidStudents: number;
  percentage: number | null;
  teacherAmount: number;
  centerAmount: number;
}

/** One row of a teacher's own daily/monthly table. */
export interface InvoiceGroupRow {
  groupName: string;
  paidStudents: number;
  amount: number;
}

export interface InvoiceTotals {
  groupCount: number;
  paidStudents: number;
  amount: number;
  centerAmount: number | null;
  teacherAmount: number | null;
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
    party?: InvoiceParty;
    teacherId?: string | null;
    teacherName?: string | null;
    teacherPercentage?: number | null;
    teacherAmount?: number | null;
    teacherRows?: InvoiceTeacherRow[] | null;
    groupRows?: InvoiceGroupRow[] | null;
    totals?: InvoiceTotals | null;
    grandTotal?: number | null;
    superAdmin?: string | null;
    reference?: string | null;
  };
}

export interface InvoiceFilters extends ListFilters {
  repetition?: InvoiceRepetition;
  party?: InvoiceParty;
}

export interface CreateInvoicePayload {
  requestId: string;
  fromDate: string;
  toDate: string;
  repetition: InvoiceRepetition;
  party: InvoiceParty;
  groupId?: string;
  teacherId?: string;
  weekdays?: number[];
}
