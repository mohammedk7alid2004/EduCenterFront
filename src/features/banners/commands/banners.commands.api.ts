import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import { bannerFormData } from '../utils';
import type { BannerValues } from '../types';

const endpoints = API_ENDPOINTS.banners;

export async function createBanner(values: BannerValues, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(
      endpoints.create,
      bannerFormData(values),
      { signal, headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120_000 },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateBanner(
  id: string,
  values: BannerValues,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.put<ApiResult<boolean>>(
      endpoints.update,
      bannerFormData(values, id),
      { signal, headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120_000 },
    );
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteBanners(ids: string[], signal?: AbortSignal): Promise<void> {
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

export async function toggleBannerStatus(id: string, signal?: AbortSignal): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.toggleStatus(id), null, {
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}
