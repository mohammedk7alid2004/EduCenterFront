import { z } from 'zod';
import { INVOICE_PARTY, INVOICE_REPETITION, MAX_INVOICE_DAYS } from '../constants/invoices.constants';

const isoDate = z.string().date('invoices.validation.dateRequired');
const repetitions = Object.values(INVOICE_REPETITION);
const parties = Object.values(INVOICE_PARTY);

export const invoiceSchema = z
  .object({
    fromDate: isoDate,
    toDate: isoDate,
    repetition: z
      .string()
      .refine(
        (value) => repetitions.some((mode) => String(mode) === value),
        'invoices.validation.repetitionRequired',
      ),
    party: z
      .string()
      .refine(
        (value) => parties.some((mode) => String(mode) === value),
        'invoices.validation.partyRequired',
      ),
    groupId: z.string(),
    teacherId: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.fromDate > values.toDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDate'],
        message: 'invoices.validation.dateOrder',
      });
    } else if (
      (Date.parse(values.toDate) - Date.parse(values.fromDate)) / 86_400_000 >=
      MAX_INVOICE_DAYS
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['toDate'],
        message: 'invoices.validation.dateLimit',
      });
    }
    if (values.repetition === String(INVOICE_REPETITION.group) && !values.groupId) {
      ctx.addIssue({
        code: 'custom',
        path: ['groupId'],
        message: 'invoices.validation.groupRequired',
      });
    }
    if (values.party === String(INVOICE_PARTY.teacher) && !values.teacherId) {
      ctx.addIssue({
        code: 'custom',
        path: ['teacherId'],
        message: 'invoices.validation.teacherRequired',
      });
    }
  });

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
