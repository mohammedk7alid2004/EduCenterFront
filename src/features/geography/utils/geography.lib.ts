import { GEO_VALIDATION } from '../constants';
import type { GeoEntityConfig } from '../config';
import type { GeoLocalized, GeoRow, GeoValues } from '../types';

function getExtension(name: string): string {
  const dotIndex = name.lastIndexOf('.');
  return dotIndex >= 0 ? name.slice(dotIndex).toLowerCase() : '';
}

export function isValidGeoImage(file: File): boolean {
  const ext = getExtension(file.name);
  const mime = file.type.toLowerCase();
  return (
    (GEO_VALIDATION.imageExtensions as readonly string[]).includes(ext) &&
    (!mime || (GEO_VALIDATION.imageMimes as readonly string[]).includes(mime))
  );
}

export function isValidGeoImageSize(file: File): boolean {
  return file.size > 0 && file.size <= GEO_VALIDATION.maxImageBytes;
}

export function localizedName(name: GeoLocalized | null | undefined, language: string): string {
  if (!name) return '';
  return (language === 'ar' ? name.ar : name.en) ?? name.en ?? name.ar ?? '';
}

export function rowName(row: GeoRow, language: string): string {
  return localizedName(row.name, language);
}

export function geoFormData(config: GeoEntityConfig, values: GeoValues): FormData {
  const formData = new FormData();
  if (values.nameAr.trim()) formData.append('NameAr', values.nameAr.trim());
  if (values.nameEn.trim()) formData.append('NameEn', values.nameEn.trim());
  if (config.hasPhoneCode && values.phoneCode.trim()) formData.append('PhoneCode', values.phoneCode.trim());
  if (config.hasPostalCode && values.postalCode.trim()) formData.append('PostalCode', values.postalCode.trim());
  if (values.countryId) formData.append('CountryId', values.countryId);
  if (values.governmentId) formData.append('GovernmentId', values.governmentId);
  if (values.cityId) formData.append('CityId', values.cityId);
  formData.append('IsActive', String(values.isActive));
  if (config.hasImage && values.image) formData.append('Image', values.image);
  return formData;
}
