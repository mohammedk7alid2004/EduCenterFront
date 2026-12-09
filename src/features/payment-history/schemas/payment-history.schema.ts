import type { TFunction } from 'i18next';
import { z } from 'zod';
import { PAYMENT_FEE_TYPE } from '../constants';

const basePaymentSchema = (t: TFunction) => ({
  studentId: z.string().min(1, t('paymentHistory.validation.studentRequired')),
  groupId: z.string().min(1, t('paymentHistory.validation.groupRequired')),
  levelId: z.string().min(1, t('paymentHistory.validation.levelRequired')),
  gradeId: z.string().min(1, t('paymentHistory.validation.gradeRequired')),
  basicPrice: z.coerce
    .number({ invalid_type_error: t('paymentHistory.validation.basicPriceInvalid') })
    .gt(0, t('paymentHistory.validation.basicPriceInvalid')),
  paidAmount: z.coerce
    .number({ invalid_type_error: t('paymentHistory.validation.paidAmountInvalid') })
    .min(0, t('paymentHistory.validation.paidAmountInvalid')),
});

export function payFeesSchema(t: TFunction) {
  return z
    .object({
      ...basePaymentSchema(t),
      feeType: z.coerce.number().optional(),
      exemptionBearer: z.coerce.number().optional(),
    })
    .refine((data) => data.paidAmount <= data.basicPrice, {
      message: t('paymentHistory.validation.paidAmountInvalid'),
      path: ['paidAmount'],
    })
    .refine(
      (data) =>
        data.feeType !== PAYMENT_FEE_TYPE.exempt ||
        data.exemptionBearer === 1 ||
        data.exemptionBearer === 2 ||
        data.exemptionBearer === 3,
      {
        message: t('paymentHistory.validation.exemptionBearerRequired'),
        path: ['exemptionBearer'],
      },
    );
}

export function changePaymentStatusSchema(t: TFunction) {
  return z
    .object({
      ...basePaymentSchema(t),
      feeType: z.coerce
        .number()
        .refine(
          (val) =>
            val === PAYMENT_FEE_TYPE.fullPayment || val === PAYMENT_FEE_TYPE.exempt,
          t('paymentHistory.validation.payingStatusRequired'),
        ),
      exemptionBearer: z.coerce.number().optional(),
    })
    .refine((data) => data.paidAmount <= data.basicPrice, {
      message: t('paymentHistory.validation.paidAmountInvalid'),
      path: ['paidAmount'],
    })
    .refine(
      (data) =>
        data.feeType !== PAYMENT_FEE_TYPE.exempt ||
        data.exemptionBearer === 1 ||
        data.exemptionBearer === 2 ||
        data.exemptionBearer === 3,
      {
        message: t('paymentHistory.validation.exemptionBearerRequired'),
        path: ['exemptionBearer'],
      },
    );
}
