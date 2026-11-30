import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type { CareerFieldDto, CareerFieldFilters } from '../types';

const endpoints = API_ENDPOINTS.careerFields;

export async function fetchCareerFieldsList(
  filters: CareerFieldFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<CareerFieldDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<CareerFieldDto>>>(
      endpoints.getAll,
      {
        signal,
        params: {
          Name: filters.name,
          PageNumber: filters.pageNumber,
          PageSize: filters.pageSize,
          IsActive: filters.isActive,
        },
      },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchCareerField(id: string, signal?: AbortSignal): Promise<CareerFieldDto> {
  try {
    const { data } = await apiClient.get<ApiResult<CareerFieldDto>>(endpoints.detail(id), {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
