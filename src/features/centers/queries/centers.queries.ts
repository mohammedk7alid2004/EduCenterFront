import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import { fetchCenter, fetchCenters } from './centers.queries.api';
import type { CenterDto, CentersFilters } from '../types';

export function useCenters(filters: CentersFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<CenterDto>, ApiError>({
    queryKey: [...QUERY_KEYS.centers, i18n.language, filters],
    queryFn: ({ signal }) => fetchCenters(filters, signal),
    enabled,
  });
}

export function useCenter(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<CenterDto, ApiError>({
    queryKey: [...QUERY_KEYS.centers, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchCenter(id!, signal),
    enabled: Boolean(id),
  });
}
