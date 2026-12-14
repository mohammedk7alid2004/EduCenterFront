import { PERMISSIONS } from '@/app/config';
import { GEO_ENDPOINTS, GEO_SELECT_MENU } from '../constants';

export type GeoKey = 'countries' | 'governorates' | 'cities' | 'villages';
export type ParentKey = 'country' | 'government' | 'city';

export interface GeoEntityConfig {
  key: GeoKey;
  i18n: string;
  endpoints: {
    getAll: string;
    detail: (id: string) => string;
    create: string;
    update: (id: string) => string;
    delete: string;
    toggleStatus: (id: string) => string;
  };
  permissions: { read: string; detail: string; create: string; update: string; delete: string; toggleStatus: string };
  parents: ParentKey[];
  hasPhoneCode: boolean;
  hasPostalCode: boolean;
  hasImage: boolean;
}

export const GEO_CONFIG: Record<GeoKey, GeoEntityConfig> = {
  countries: {
    key: 'countries',
    i18n: 'countries',
    endpoints: GEO_ENDPOINTS.countries,
    permissions: PERMISSIONS.countries,
    parents: [],
    hasPhoneCode: true,
    hasPostalCode: false,
    hasImage: true,
  },
  governorates: {
    key: 'governorates',
    i18n: 'governorates',
    endpoints: GEO_ENDPOINTS.governorates,
    permissions: PERMISSIONS.governorates,
    parents: ['country'],
    hasPhoneCode: false,
    hasPostalCode: true,
    hasImage: false,
  },
  cities: {
    key: 'cities',
    i18n: 'cities',
    endpoints: GEO_ENDPOINTS.cities,
    permissions: PERMISSIONS.cities,
    parents: ['country', 'government'],
    hasPhoneCode: false,
    hasPostalCode: false,
    hasImage: false,
  },
  villages: {
    key: 'villages',
    i18n: 'villages',
    endpoints: GEO_ENDPOINTS.villages,
    permissions: PERMISSIONS.villages,
    parents: ['country', 'government', 'city'],
    hasPhoneCode: false,
    hasPostalCode: false,
    hasImage: false,
  },
};

export const SELECT_MENU_ENDPOINTS = GEO_SELECT_MENU;
