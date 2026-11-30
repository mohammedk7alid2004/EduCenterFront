import type { AuditFields, ListFilters } from '@/shared/types';

export interface CareerFieldLocalizedDto {
  ar: string | null;
  en: string | null;
}

export interface CareerFieldDto extends AuditFields {
  id: string;
  name: CareerFieldLocalizedDto;
  isActive: boolean;
}

export type CareerFieldFilters = ListFilters;

export interface CareerFieldValues {
  nameAr: string;
  nameEn: string;
}
