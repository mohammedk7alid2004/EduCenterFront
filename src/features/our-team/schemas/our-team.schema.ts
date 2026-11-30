import type { TFunction } from 'i18next';
import { z } from 'zod';
import { OUR_TEAM_VALIDATION } from '../constants';
import { isValidHttpUrl, isValidOurTeamImageType } from '../utils';

export function createOurTeamSchema(t: TFunction, isEdit: boolean, arabic: boolean) {
  return z
    .object({
      titleAr: z.string().max(OUR_TEAM_VALIDATION.titleMax).default(''),
      titleEn: z.string().max(OUR_TEAM_VALIDATION.titleMax).default(''),
      descriptionAr: z.string().max(OUR_TEAM_VALIDATION.descriptionMax).default(''),
      descriptionEn: z.string().max(OUR_TEAM_VALIDATION.descriptionMax).default(''),
      careerFieldId: z.string().min(1, t('ourTeam.validation.careerFieldRequired')),
      image: z
        .instanceof(File)
        .nullable()
        .superRefine((file, ctx) => {
          if (!file) {
            if (!isEdit) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t('ourTeam.validation.imageRequired'),
              });
            }
            return;
          }
          if (!isValidOurTeamImageType(file)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('ourTeam.validation.imageType'),
            });
            return;
          }
          if (file.size <= 0 || file.size > OUR_TEAM_VALIDATION.maxImageBytes) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('ourTeam.validation.imageSize'),
            });
          }
        }),
      socialMediaLinks: z
        .array(
          z
            .object({
              platformName: z.string().max(OUR_TEAM_VALIDATION.platformMax),
              url: z.string().max(OUR_TEAM_VALIDATION.urlMax),
            })
            .superRefine((item, ctx) => {
              const hasPlatform = Boolean(item.platformName.trim());
              const hasUrl = Boolean(item.url.trim());
              if (!hasPlatform && !hasUrl) return;
              if (!hasPlatform) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['platformName'],
                  message: t('ourTeam.validation.socialPlatformRequired'),
                });
              }
              if (!hasUrl || !isValidHttpUrl(item.url)) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['url'],
                  message: t('ourTeam.validation.socialUrlInvalid'),
                });
              }
            }),
        )
        .default([]),
    })
    .refine((data) => Boolean((arabic ? data.titleAr : data.titleEn).trim()), {
      path: [arabic ? 'titleAr' : 'titleEn'],
      message: t('ourTeam.validation.titleRequired'),
    })
    .refine((data) => Boolean((arabic ? data.descriptionAr : data.descriptionEn).trim()), {
      path: [arabic ? 'descriptionAr' : 'descriptionEn'],
      message: t('ourTeam.validation.descriptionRequired'),
    });
}
