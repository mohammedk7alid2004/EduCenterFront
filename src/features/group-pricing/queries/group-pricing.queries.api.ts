import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type {
  GroupPricingDto,
  GroupPricingGroupOption,
  GroupPricingListFilters,
} from '../types';

const endpoints = API_ENDPOINTS.groupPricing;

export async function fetchGroupPricings(
  filters: GroupPricingListFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<GroupPricingDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<GroupPricingDto>>>(
      endpoints.getAll,
      {
        signal,
        params: {
          Search: filters.name,
          PageNumber: filters.pageNumber,
          PageSize: filters.pageSize,
          GroupId: filters.groupId,
          PricingType: filters.pricingType,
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

export async function fetchGroupPricing(
  id: string,
  signal?: AbortSignal,
): Promise<GroupPricingDto> {
  try {
    const { data } = await apiClient.get<ApiResult<GroupPricingDto>>(endpoints.detail(id), {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchGroupPricingGroups(
  signal?: AbortSignal,
): Promise<GroupPricingGroupOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<GroupPricingGroupOption[]>>(endpoints.groups, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
