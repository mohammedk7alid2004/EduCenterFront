import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type { CenterDto, CentersFilters } from '../types';

const endpoints = API_ENDPOINTS.centers;

export async function fetchCenters(
  filters: CentersFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<CenterDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<CenterDto>>>(endpoints.getAll, {
      signal,
      params: {
        Search: filters.name,
        PageNumber: filters.pageNumber,
        PageSize: filters.pageSize,
        IsActive: filters.isActive,
      },
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchCenter(id: string, signal?: AbortSignal): Promise<CenterDto> {
  try {
    const { data } = await apiClient.get<ApiResult<CenterDto>>(endpoints.detail(id), { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
