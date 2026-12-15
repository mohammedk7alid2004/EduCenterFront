import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import { centerFormData } from '../utils';
import type { CenterValues } from '../types';

const endpoints = API_ENDPOINTS.centers;

export async function createCenter(values: CenterValues, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(endpoints.create, centerFormData(values), {
      signal,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateCenter(
  id: string,
  values: CenterValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      endpoints.update(id),
      centerFormData(values),
      { signal, headers: { 'Content-Type': 'multipart/form-data' } },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteCenters(ids: string[], signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.delete<ApiResult<boolean>>(endpoints.delete, {
      data: { ids },
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function toggleCenterStatus(id: string, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}
