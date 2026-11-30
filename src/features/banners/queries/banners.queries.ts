import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import { fetchBanner, fetchBanners } from './banners.queries.api';
import type { BannerDto, BannersFilters } from '../types';

export function useBanners(filters: BannersFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<BannerDto>, ApiError>({
    queryKey: [...QUERY_KEYS.banners, i18n.language, filters],
    queryFn: ({ signal }) => fetchBanners(filters, signal),
    enabled,
  });
}

export function useBanner(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<BannerDto, ApiError>({
    queryKey: [...QUERY_KEYS.banners, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchBanner(id!, signal),
    enabled: Boolean(id),
  });
}
