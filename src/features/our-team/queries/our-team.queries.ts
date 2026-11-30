import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import { fetchCareerFields, fetchOurTeam, fetchOurTeams } from './our-team.queries.api';
import type { CareerFieldOption, OurTeamDto, OurTeamFilters } from '../types';

export function useOurTeams(filters: OurTeamFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<OurTeamDto>, ApiError>({
    queryKey: [...QUERY_KEYS.ourTeam, i18n.language, filters],
    queryFn: ({ signal }) => fetchOurTeams(filters, signal),
    enabled,
  });
}

export function useOurTeam(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<OurTeamDto, ApiError>({
    queryKey: [...QUERY_KEYS.ourTeam, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchOurTeam(id!, signal),
    enabled: Boolean(id),
  });
}

export function useCareerFields() {
  const { i18n } = useTranslation();
  return useQuery<CareerFieldOption[], ApiError>({
    queryKey: [...QUERY_KEYS.ourTeam, QUERY_KEYS.options, 'career-fields', i18n.language],
    queryFn: ({ signal }) => fetchCareerFields(signal),
  });
}
