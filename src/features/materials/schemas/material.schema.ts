import type { TFunction } from 'i18next';
import { z } from 'zod';
import { MATERIAL_VALIDATION } from '../constants';
import {
  classifyLocalMaterialFile,
  isValidMaterialFileSize,
  isValidMaterialFileType,
  maxBytesForMaterialKind,
} from '../utils';

export function createMaterialSchema(t: TFunction, isEdit: boolean) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t('materials.validation.nameRequired'))
      .max(MATERIAL_VALIDATION.nameMax, t('materials.validation.nameMax')),
    groupId: z.string().default(''),
    levelId: z.string().min(1, t('materials.validation.levelRequired')),
    gradeId: z.string().min(1, t('materials.validation.gradeRequired')),
    isActive: z.boolean().default(true),
    file: z
      .instanceof(File)
      .nullable()
      .superRefine((file, ctx) => {
        if (!file) {
          if (!isEdit) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: t('materials.validation.fileRequired'),
            });
          }
          return;
        }
        if (!isValidMaterialFileType(file)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('materials.validation.fileType'),
          });
          return;
        }
        if (!isValidMaterialFileSize(file)) {
          const maxMb = Math.round(
            maxBytesForMaterialKind(classifyLocalMaterialFile(file)) / (1024 * 1024),
          );
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t('materials.validation.fileSize', { max: maxMb }),
          });
        }
      }),
  });
}
