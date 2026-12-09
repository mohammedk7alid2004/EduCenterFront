import type { TFunction } from 'i18next';
import { z } from 'zod';
import { PRICING_TYPE } from '../types';

export function groupPricingSchema(t: TFunction) {
  return z.object({
    groupId: z.string().min(1, t('expenses.validation.groupRequired')),
    basicPrice: z.coerce
      .number({ invalid_type_error: t('expenses.validation.priceInvalid') })
      .gt(0, t('expenses.validation.priceInvalid')),
    pricingType: z.coerce
      .number()
      .refine(
        (value) => value === PRICING_TYPE.monthly || value === PRICING_TYPE.perGroup,
        t('expenses.validation.typeRequired'),
      ),
  });
}
