import type { ListFilters } from '@/shared/types';

export interface GeoLocalized {
  en: string | null;
  ar: string | null;
}

export interface GeoNamed extends GeoLocalized {
  id: string | null;
}

export interface CountryDto {
  id: string;
  name: GeoLocalized;
  phoneCode: string;
  image: string | null;
  isActive: boolean;
  showAsFeature: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface GovernmentDto {
  id: string;
  name: GeoLocalized | null;
  country: GeoNamed | null;
  postalCode: string | null;
  phoneCode: string | null;
  isActive: boolean;
  showAsFeature: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface CityDto {
  id: string;
  name: GeoLocalized;
  governmentName: GeoNamed | null;
  countryName: GeoNamed | null;
  postalCode: string | null;
  phoneCode: string | null;
  isActive: boolean;
  showAsFeature: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface VillageDto {
  id: string;
  name: GeoLocalized | null;
  cityName: GeoNamed | null;
  governmentName: GeoNamed | null;
  countryName: GeoNamed | null;
  postalCode: string | null;
  phoneCode: string | null;
  isActive: boolean;
  showAsFeature: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export type GeoRow = CountryDto | GovernmentDto | CityDto | VillageDto;

export interface SelectOption {
  id: string;
  name: GeoLocalized;
  imageUrl: string | null;
}

export type GeoFilters = ListFilters;

export interface GeoValues {
  nameAr: string;
  nameEn: string;
  phoneCode: string;
  postalCode: string;
  countryId: string;
  governmentId: string;
  cityId: string;
  isActive: boolean;
  image: File | null;
}
