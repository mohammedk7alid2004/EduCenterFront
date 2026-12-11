import { z } from 'zod';
import { INVOICE_REPETITION, MAX_INVOICE_DAYS } from '../constants/invoices.constants';

const isoDate = z.string().date('invoices.validation.dateRequired');
const repetitions = Object.values(INVOICE_REPETITION);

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
    groupId: z.string(),
    weekdays: z.array(z.number().int().min(0).max(6)),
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
    if (values.repetition === String(INVOICE_REPETITION.daily) && !values.weekdays.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['weekdays'],
        message: 'invoices.validation.weekdaysRequired',
      });
    }
  });

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
