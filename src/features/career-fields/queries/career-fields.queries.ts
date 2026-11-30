import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import { fetchCareerField, fetchCareerFieldsList } from './career-fields.queries.api';
import type { CareerFieldDto, CareerFieldFilters } from '../types';

export function useCareerFieldsList(filters: CareerFieldFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<CareerFieldDto>, ApiError>({
    queryKey: [...QUERY_KEYS.careerFields, i18n.language, filters],
    queryFn: ({ signal }) => fetchCareerFieldsList(filters, signal),
    enabled,
  });
}

export function useCareerField(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<CareerFieldDto, ApiError>({
    queryKey: [...QUERY_KEYS.careerFields, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchCareerField(id!, signal),
    enabled: Boolean(id),
  });
}
