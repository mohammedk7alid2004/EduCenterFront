export const GEO_VALIDATION = {
  nameMax: 200,
  codeMax: 20,
  maxImageBytes: 15 * 1024 * 1024,
  imageExtensions: ['.png', '.jpg', '.jpeg', '.webp', '.gif'],
  imageMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'],
  accept: 'image/png,image/jpeg,image/webp,image/gif',
} as const;

export const GEO_ENDPOINTS = {
  countries: {
    getAll: '/v1/Country',
    detail: (id: string) => `/v1/Country/${encodeURIComponent(id)}`,
    create: '/v1/Country',
    update: (id: string) => `/v1/Country/${encodeURIComponent(id)}`,
    delete: '/v1/Country',
    toggleStatus: (id: string) => `/v1/Country/toggle-status/${encodeURIComponent(id)}`,
  },
  governorates: {
    getAll: '/v1/Government',
    detail: (id: string) => `/v1/Government/${encodeURIComponent(id)}`,
    create: '/v1/Government',
    update: (id: string) => `/v1/Government/${encodeURIComponent(id)}`,
    delete: '/v1/Government',
    toggleStatus: (id: string) => `/v1/Government/toggle-status/${encodeURIComponent(id)}`,
  },
  cities: {
    getAll: '/v1/City',
    detail: (id: string) => `/v1/City/${encodeURIComponent(id)}`,
    create: '/v1/City',
    update: (id: string) => `/v1/City/${encodeURIComponent(id)}`,
    delete: '/v1/City',
    toggleStatus: (id: string) => `/v1/City/toggle-status/${encodeURIComponent(id)}`,
  },
  villages: {
    getAll: '/v1/Village',
    detail: (id: string) => `/v1/Village/${encodeURIComponent(id)}`,
    create: '/v1/Village',
    update: (id: string) => `/v1/Village/${encodeURIComponent(id)}`,
    delete: '/v1/Village',
    toggleStatus: (id: string) => `/v1/Village/toggle-status/${encodeURIComponent(id)}`,
  },
} as const;

export const GEO_SELECT_MENU = {
  countries: '/v1/select-menu/GetCountries',
  governments: '/v1/select-menu/GetGovernments',
  cities: '/v1/select-menu/GetCities',
  villages: '/v1/select-menu/GetVillages',
} as const;
