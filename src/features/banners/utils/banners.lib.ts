import { BANNER_FILE_TYPE, BANNER_VALIDATION } from '../constants';
import type { BannerFileKind, BannerValues } from '../types';

function getExtension(name: string): string {
  const dotIndex = name.lastIndexOf('.');
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : '';
}

export function classifyLocalBannerFile(file: File): BannerFileKind | null {
  const ext = getExtension(file.name);
  const mime = file.type.toLowerCase();

  if (
    (BANNER_VALIDATION.imageExtensions as readonly string[]).includes(ext) &&
    (!mime || (BANNER_VALIDATION.imageMimes as readonly string[]).includes(mime))
  ) {
    return 'image';
  }
  if (
    (BANNER_VALIDATION.videoExtensions as readonly string[]).includes(ext) &&
    (!mime ||
      mime === 'application/octet-stream' ||
      mime.startsWith('video/') ||
      (BANNER_VALIDATION.videoMimes as readonly string[]).includes(mime))
  ) {
    return 'video';
  }
  return null;
}

export function isValidBannerFileType(file: File): boolean {
  return classifyLocalBannerFile(file) !== null;
}

export function isValidBannerFileSize(file: File): boolean {
  const kind = classifyLocalBannerFile(file);
  if (kind === 'image') return file.size > 0 && file.size <= BANNER_VALIDATION.maxImageBytes;
  if (kind === 'video') return file.size > 0 && file.size <= BANNER_VALIDATION.maxVideoBytes;
  return false;
}

export function maxBytesForBannerKind(kind: BannerFileKind | null): number {
  return kind === 'video' ? BANNER_VALIDATION.maxVideoBytes : BANNER_VALIDATION.maxImageBytes;
}

export function resolveBannerFileKind(
  fileType: number | string | undefined,
  contentType?: string,
  fileNameOrUrl?: string,
): BannerFileKind {
  if (fileType === BANNER_FILE_TYPE.video || fileType === 'Video' || fileType === '2')
    return 'video';
  if (fileType === BANNER_FILE_TYPE.image || fileType === 'Image' || fileType === '1')
    return 'image';

  const mime = (contentType ?? '').toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';

  const ext = getExtension(fileNameOrUrl?.split('?')[0] ?? '');
  if ((BANNER_VALIDATION.videoExtensions as readonly string[]).includes(ext)) return 'video';
  return 'image';
}

export function formatBannerDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function normalizeBannerDateInput(dateStr?: string | null): string {
  if (!dateStr) return '';
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(dateStr);
  return match ? match[1]! : '';
}

export function isValidOptionalHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function bannerFormData(values: BannerValues, id?: string): FormData {
  const formData = new FormData();
  if (id) formData.append('Id', id);
  if (values.redirectLink.trim()) formData.append('RedirectLink', values.redirectLink.trim());
  formData.append('StartDate', values.startDate);
  formData.append('EndDate', values.endDate);
  formData.append('IsActive', String(values.isActive));
  if (values.file) formData.append('File', values.file);
  return formData;
}
