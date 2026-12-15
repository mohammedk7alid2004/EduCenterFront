import type { TFunction } from 'i18next';
import { z } from 'zod';
import { CENTER_VALIDATION } from '../constants';
import { isValidCenterImage, isValidCenterImageSize } from '../utils';

export function createCenterSchema(t: TFunction, isEdit: boolean) {
  return z
    .object({
      nameAr: z.string().max(CENTER_VALIDATION.nameMax).default(''),
      nameEn: z.string().max(CENTER_VALIDATION.nameMax).default(''),
      email: z.string().max(CENTER_VALIDATION.emailMax).default(''),
      password: z.string().default(''),
      isActive: z.boolean().default(true),
      image: z
        .instanceof(File)
        .nullable()
        .superRefine((file, ctx) => {
          if (!file) return;
          if (!isValidCenterImage(file)) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('centers.validation.imageType') });
            return;
          }
          if (!isValidCenterImageSize(file)) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('centers.validation.imageSize') });
          }
        }),
    })
    .superRefine((values, ctx) => {
      if (!values.nameAr.trim() && !values.nameEn.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nameEn'],
          message: t('centers.validation.nameRequired'),
        });
      }
      if (!values.email.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: t('centers.validation.emailRequired'),
        });
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['email'],
          message: t('centers.validation.emailInvalid'),
        });
      }
      if (!isEdit && values.password.trim().length < CENTER_VALIDATION.passwordMin) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password'],
          message: t('centers.validation.passwordRequired'),
        });
      }
      if (isEdit && values.password.trim() && values.password.trim().length < CENTER_VALIDATION.passwordMin) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['password'],
          message: t('centers.validation.passwordShort'),
        });
      }
    });
}
