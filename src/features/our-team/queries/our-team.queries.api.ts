import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type { CareerFieldOption, OurTeamDto, OurTeamFilters } from '../types';

const endpoints = API_ENDPOINTS.ourTeam;

export async function fetchOurTeams(
  filters: OurTeamFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<OurTeamDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<OurTeamDto>>>(endpoints.getAll, {
      signal,
      params: {
        Name: filters.name,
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

export async function fetchOurTeam(id: string, signal?: AbortSignal): Promise<OurTeamDto> {
  try {
    const { data } = await apiClient.get<ApiResult<OurTeamDto>>(endpoints.detail(id), { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchCareerFields(signal?: AbortSignal): Promise<CareerFieldOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<CareerFieldOption[]>>(endpoints.careerFields, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
