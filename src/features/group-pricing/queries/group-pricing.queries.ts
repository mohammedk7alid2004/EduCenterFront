import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import {
  fetchGroupPricing,
  fetchGroupPricingGroups,
  fetchGroupPricings,
} from './group-pricing.queries.api';
import type {
  GroupPricingDto,
  GroupPricingGroupOption,
  GroupPricingListFilters,
} from '../types';

export function useGroupPricings(filters: GroupPricingListFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<GroupPricingDto>, ApiError>({
    queryKey: [...QUERY_KEYS.groupPricing, i18n.language, filters],
    queryFn: ({ signal }) => fetchGroupPricings(filters, signal),
    enabled,
  });
}

export function useGroupPricing(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<GroupPricingDto, ApiError>({
    queryKey: [...QUERY_KEYS.groupPricing, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchGroupPricing(id!, signal),
    enabled: Boolean(id),
  });
}

export function useGroupPricingGroups() {
  const { i18n } = useTranslation();
  return useQuery<GroupPricingGroupOption[], ApiError>({
    queryKey: [...QUERY_KEYS.groupPricing, QUERY_KEYS.options, 'groups', i18n.language],
    queryFn: ({ signal }) => fetchGroupPricingGroups(signal),
  });
}
