import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError, unwrapExcelBlob } from '@/shared/api';
import type { ApiResult, ExcelImportResult } from '@/shared/types';
import { ourTeamFormData } from '../utils';
import type { OurTeamFilters, OurTeamValues } from '../types';

const endpoints = API_ENDPOINTS.ourTeam;

export async function createOurTeam(values: OurTeamValues, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(
      endpoints.create,
      ourTeamFormData(values),
      { signal, headers: { 'Content-Type': 'multipart/form-data' } },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateOurTeam(
  id: string,
  values: OurTeamValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      endpoints.update,
      ourTeamFormData(values, id),
      { signal, headers: { 'Content-Type': 'multipart/form-data' } },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteOurTeams(ids: string[], signal?: AbortSignal): Promise<void> {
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

export async function toggleOurTeamStatus(id: string, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function exportOurTeams(filters: OurTeamFilters, signal?: AbortSignal): Promise<Blob> {
  try {
    const params: Record<string, string | number | boolean> = {};
    if (filters.name) params['Name'] = filters.name;
    if (filters.isActive !== undefined) params['IsActive'] = filters.isActive;
    const { data } = await apiClient.get<Blob>(endpoints.export, {
      responseType: 'blob',
      params,
      signal,
    });
    return await unwrapExcelBlob(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchOurTeamTemplate(signal?: AbortSignal): Promise<Blob> {
  try {
    const { data } = await apiClient.get<Blob>(endpoints.template, {
      responseType: 'blob',
      signal,
    });
    return await unwrapExcelBlob(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function importOurTeams(file: File, signal?: AbortSignal): Promise<ExcelImportResult> {
  const payload = new FormData();
  payload.append('file', file);
  try {
    const { data } = await apiClient.post<ApiResult<ExcelImportResult>>(endpoints.import, payload, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
