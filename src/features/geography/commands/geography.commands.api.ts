import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import { geoFormData } from '../utils';
import type { GeoEntityConfig } from '../config';
import type { GeoValues } from '../types';

export async function createGeoItem(
  config: GeoEntityConfig,
  values: GeoValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(config.endpoints.create, geoFormData(config, values), {
      signal,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateGeoItem(
  config: GeoEntityConfig,
  id: string,
  values: GeoValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      config.endpoints.update(id),
      geoFormData(config, values),
      { signal, headers: { 'Content-Type': 'multipart/form-data' } },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteGeoItems(
  config: GeoEntityConfig,
  ids: string[],
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.delete<ApiResult<boolean>>(config.endpoints.delete, {
      data: { ids },
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function toggleGeoStatus(
  config: GeoEntityConfig,
  id: string,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(config.endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}
