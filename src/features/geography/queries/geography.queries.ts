import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import { fetchGeoItem, fetchGeoList, fetchSelectMenu, selectMenuUrls } from './geography.queries.api';
import type { GeoEntityConfig } from '../config';
import type { GeoFilters, GeoRow, SelectOption } from '../types';

export function useGeoList<T extends GeoRow>(config: GeoEntityConfig, filters: GeoFilters) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<T>, ApiError>({
    queryKey: [...QUERY_KEYS.geography, config.key, i18n.language, filters],
    queryFn: ({ signal }) => fetchGeoList<T>(config, filters, signal),
  });
}

export function useGeoItem<T extends GeoRow>(config: GeoEntityConfig, id?: string) {
  const { i18n } = useTranslation();
  return useQuery<T, ApiError>({
    queryKey: [...QUERY_KEYS.geography, config.key, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchGeoItem<T>(config, id!, signal),
    enabled: Boolean(id),
  });
}

export function useSelectMenu(
  menu: keyof typeof selectMenuUrls,
  parentId?: string,
  enabled = true,
) {
  const { i18n } = useTranslation();
  return useQuery<SelectOption[], ApiError>({
    queryKey: ['select-menu', menu, i18n.language, parentId ?? 'all'],
    queryFn: ({ signal }) => fetchSelectMenu(selectMenuUrls[menu], parentId, signal),
    enabled,
    staleTime: 60_000,
  });
}
