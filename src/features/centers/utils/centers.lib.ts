import { CENTER_VALIDATION } from '../constants';
import type { CenterDto, CenterValues } from '../types';

function getExtension(name: string): string {
  const dotIndex = name.lastIndexOf('.');
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : '';
}

export function isValidCenterImage(file: File): boolean {
  const ext = getExtension(file.name);
  const mime = file.type.toLowerCase();
  return (
    (CENTER_VALIDATION.imageExtensions as readonly string[]).includes(ext) &&
    (!mime || (CENTER_VALIDATION.imageMimes as readonly string[]).includes(mime))
  );
}

export function isValidCenterImageSize(file: File): boolean {
  return file.size > 0 && file.size <= CENTER_VALIDATION.maxImageBytes;
}

export function centerName(center: CenterDto, language: string): string {
  return (
    (language === 'ar' ? center.name?.ar : center.name?.en) ?? center.name?.en ?? center.name?.ar ?? ''
  );
}

export function centerFormData(values: CenterValues, id?: string): FormData {
  const formData = new FormData();
  if (id) formData.append('Id', id);
  if (values.nameAr.trim()) formData.append('NameAr', values.nameAr.trim());
  if (values.nameEn.trim()) formData.append('NameEn', values.nameEn.trim());
  if (values.email.trim()) formData.append('Email', values.email.trim());
  if (values.password.trim()) formData.append('Password', values.password.trim());
  formData.append('IsActive', String(values.isActive));
  if (values.image) formData.append('Image', values.image);
  return formData;
}
