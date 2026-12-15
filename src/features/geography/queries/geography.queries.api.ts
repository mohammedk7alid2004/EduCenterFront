import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import { GEO_SELECT_MENU } from '../constants';
import type { GeoEntityConfig } from '../config';
import type { GeoFilters, GeoRow, SelectOption } from '../types';

export async function fetchGeoList<T extends GeoRow>(
  config: GeoEntityConfig,
  filters: GeoFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<T>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<T>>>(config.endpoints.getAll, {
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

export async function fetchGeoItem<T extends GeoRow>(
  config: GeoEntityConfig,
  id: string,
  signal?: AbortSignal,
): Promise<T> {
  try {
    const { data } = await apiClient.get<ApiResult<T>>(config.endpoints.detail(id), { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchSelectMenu(
  url: string,
  parentId?: string,
  signal?: AbortSignal,
): Promise<SelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<SelectOption[]>>(url, {
      signal,
      params: parentId ? { parentId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const selectMenuUrls = GEO_SELECT_MENU;
