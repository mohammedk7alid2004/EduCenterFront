import type { TFunction } from 'i18next';
import { z } from 'zod';
import { BANNER_VALIDATION } from '../constants';
import {
  classifyLocalBannerFile,
  isValidBannerFileSize,
  isValidBannerFileType,
  isValidOptionalHttpUrl,
  maxBytesForBannerKind,
} from '../utils';

export function createBannerSchema(t: TFunction, isEdit: boolean) {
  return z
    .object({
      redirectLink: z
        .string()
        .max(BANNER_VALIDATION.redirectLinkMax)
        .refine(isValidOptionalHttpUrl, t('banners.validation.redirectLinkInvalid'))
        .default(''),
      startDate: z.string().min(1, t('banners.validation.startDateRequired')),
      endDate: z.string().min(1, t('banners.validation.endDateRequired')),
      isActive: z.boolean().default(true),
      file: z
        .instanceof(File)
        .nullable()
        .superRefine((file, ctx) => {
          if (!file) {
            if (!isEdit) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t('banners.validation.fileRequired'),
              });
            }
            return;
          }
          if (!isValidBannerFileType(file)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('banners.validation.fileType'),
            });
            return;
          }
          if (!isValidBannerFileSize(file)) {
            const maxMb = Math.round(
              maxBytesForBannerKind(classifyLocalBannerFile(file)) / (1024 * 1024),
            );
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('banners.validation.fileSize', { max: maxMb }),
            });
          }
        }),
    })
    .refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
      path: ['endDate'],
      message: t('banners.validation.endDateBeforeStart'),
    });
}
