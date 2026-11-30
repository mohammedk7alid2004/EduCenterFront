import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type { BannerDto, BannersFilters } from '../types';

const endpoints = API_ENDPOINTS.banners;

export async function fetchBanners(
  filters: BannersFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<BannerDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<BannerDto>>>(endpoints.getAll, {
      signal,
      params: {
        Search: filters.name,
        PageNumber: filters.pageNumber,
        PageSize: filters.pageSize,
        IsActive: filters.isActive,
        StartDateFrom: filters.startDateFrom,
        EndDateTo: filters.endDateTo,
        FileType: filters.fileType,
      },
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchBanner(id: string, signal?: AbortSignal): Promise<BannerDto> {
  try {
    const { data } = await apiClient.get<ApiResult<BannerDto>>(endpoints.detail(id), { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
