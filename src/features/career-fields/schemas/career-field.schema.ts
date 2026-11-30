import type { TFunction } from 'i18next';
import { z } from 'zod';
import { CAREER_FIELD_VALIDATION } from '../constants';

export function createCareerFieldSchema(t: TFunction, arabic: boolean) {
  return z
    .object({
      nameAr: z
        .string()
        .max(CAREER_FIELD_VALIDATION.nameMax, t('careerFields.validation.nameMax'))
        .default(''),
      nameEn: z
        .string()
        .max(CAREER_FIELD_VALIDATION.nameMax, t('careerFields.validation.nameMax'))
        .default(''),
    })
    .refine((data) => Boolean((arabic ? data.nameAr : data.nameEn).trim()), {
      path: [arabic ? 'nameAr' : 'nameEn'],
      message: t('careerFields.validation.nameRequired'),
    });
}
