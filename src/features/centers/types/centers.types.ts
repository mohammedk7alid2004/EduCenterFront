import type { ListFilters } from '@/shared/types';

export interface CenterLocalized {
  ar: string;
  en: string;
}

export interface CenterDto {
  id: string;
  name: CenterLocalized | null;
  email: string;
  image: string | null;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export type CentersFilters = ListFilters;

export interface CenterValues {
  nameAr: string;
  nameEn: string;
  email: string;
  password: string;
  isActive: boolean;
  image: File | null;
}
