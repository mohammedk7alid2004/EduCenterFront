import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError, unwrapExcelBlob } from '@/shared/api';
import type { ApiResult, ExcelImportResult } from '@/shared/types';
import type { CareerFieldFilters, CareerFieldValues } from '../types';

const endpoints = API_ENDPOINTS.careerFields;

export async function createCareerField(
  values: CareerFieldValues,
  signal?: AbortSignal,
): Promise<void> {
  const resolved = values.nameAr.trim() || values.nameEn.trim();
  try {
    const { data } = await apiClient.post<ApiResult<string>>(
      endpoints.create,
      {
        nameAr: values.nameAr.trim() || resolved,
        nameEn: values.nameEn.trim() || resolved,
      },
      { signal },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateCareerField(
  id: string,
  values: CareerFieldValues,
  signal?: AbortSignal,
): Promise<void> {
  const resolved = values.nameAr.trim() || values.nameEn.trim();
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      endpoints.update,
      {
        id,
        nameAr: values.nameAr.trim() || resolved,
        nameEn: values.nameEn.trim() || resolved,
      },
      { signal },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteCareerFields(ids: string[], signal?: AbortSignal): Promise<void> {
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

export async function toggleCareerFieldStatus(id: string, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function exportCareerFields(
  filters: CareerFieldFilters,
  signal?: AbortSignal,
): Promise<Blob> {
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

export async function fetchCareerFieldTemplate(signal?: AbortSignal): Promise<Blob> {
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

export async function importCareerFields(
  file: File,
  signal?: AbortSignal,
): Promise<ExcelImportResult> {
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
