import { MATERIAL_FILE_TYPE, MATERIAL_VALIDATION } from '../constants';
import type { MaterialFileKind, MaterialLocalizedDto, MaterialValues } from '../types';

export function materialLocalizedName(
  localized: MaterialLocalizedDto | null | undefined,
  language: string,
): string {
  if (!localized) return '';
  return language.startsWith('ar') ? localized.ar || localized.en : localized.en || localized.ar;
}

function getExtension(name: string): string {
  const dotIndex = name.lastIndexOf('.');
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : '';
}

export function classifyLocalMaterialFile(file: File): MaterialFileKind | null {
  const ext = getExtension(file.name);
  const mime = file.type.toLowerCase();

  if (
    (MATERIAL_VALIDATION.imageExtensions as readonly string[]).includes(ext) &&
    (!mime || (MATERIAL_VALIDATION.imageMimes as readonly string[]).includes(mime))
  ) {
    return 'image';
  }
  if (
    (MATERIAL_VALIDATION.pdfExtensions as readonly string[]).includes(ext) &&
    (!mime ||
      mime === 'application/octet-stream' ||
      (MATERIAL_VALIDATION.pdfMimes as readonly string[]).includes(mime))
  ) {
    return 'pdf';
  }
  if (
    (MATERIAL_VALIDATION.videoExtensions as readonly string[]).includes(ext) &&
    (!mime ||
      mime === 'application/octet-stream' ||
      mime.startsWith('video/') ||
      (MATERIAL_VALIDATION.videoMimes as readonly string[]).includes(mime))
  ) {
    return 'video';
  }
  return null;
}

export function isValidMaterialFileType(file: File): boolean {
  return classifyLocalMaterialFile(file) !== null;
}

export function isValidMaterialFileSize(file: File): boolean {
  const kind = classifyLocalMaterialFile(file);
  if (kind === 'image') return file.size > 0 && file.size <= MATERIAL_VALIDATION.maxImageBytes;
  if (kind === 'pdf') return file.size > 0 && file.size <= MATERIAL_VALIDATION.maxPdfBytes;
  if (kind === 'video') return file.size > 0 && file.size <= MATERIAL_VALIDATION.maxVideoBytes;
  return false;
}

export function maxBytesForMaterialKind(kind: MaterialFileKind | null): number {
  if (kind === 'image') return MATERIAL_VALIDATION.maxImageBytes;
  if (kind === 'video') return MATERIAL_VALIDATION.maxVideoBytes;
  return MATERIAL_VALIDATION.maxPdfBytes;
}

export function resolveMaterialFileKind(
  fileType: number | string | undefined,
  contentType?: string,
  fileNameOrUrl?: string,
): MaterialFileKind {
  if (fileType === MATERIAL_FILE_TYPE.pdf || fileType === 'Pdf' || fileType === '2') return 'pdf';
  if (fileType === MATERIAL_FILE_TYPE.video || fileType === 'Video' || fileType === '3')
    return 'video';
  if (fileType === MATERIAL_FILE_TYPE.image || fileType === 'Image' || fileType === '1')
    return 'image';

  const mime = (contentType ?? '').toLowerCase();
  if (mime.includes('pdf')) return 'pdf';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';

  const ext = getExtension(fileNameOrUrl?.split('?')[0] ?? '');
  if ((MATERIAL_VALIDATION.pdfExtensions as readonly string[]).includes(ext)) return 'pdf';
  if ((MATERIAL_VALIDATION.videoExtensions as readonly string[]).includes(ext)) return 'video';
  return 'image';
}

export function materialFormData(values: MaterialValues, id?: string): FormData {
  const formData = new FormData();
  if (id) formData.append('Id', id);
  formData.append('Name', values.name.trim());
  if (values.groupId) formData.append('GroupId', values.groupId);
  formData.append('LevelId', values.levelId);
  formData.append('GradeId', values.gradeId);
  formData.append('IsActive', String(values.isActive));
  if (values.file) formData.append('File', values.file);
  return formData;
}
