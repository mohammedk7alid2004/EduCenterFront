import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import { MATERIAL_UPLOAD_TIMEOUT_MS } from '../constants';
import { materialFormData } from '../utils';
import type { MaterialValues } from '../types';

const endpoints = API_ENDPOINTS.materials;

export async function createMaterial(values: MaterialValues, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(
      endpoints.create,
      materialFormData(values),
      { signal, headers: { 'Content-Type': 'multipart/form-data' }, timeout: MATERIAL_UPLOAD_TIMEOUT_MS },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateMaterial(
  id: string,
  values: MaterialValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      endpoints.update,
      materialFormData(values, id),
      { signal, headers: { 'Content-Type': 'multipart/form-data' }, timeout: MATERIAL_UPLOAD_TIMEOUT_MS },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteMaterials(ids: string[], signal?: AbortSignal): Promise<void> {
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

export async function toggleMaterialStatus(id: string, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}
