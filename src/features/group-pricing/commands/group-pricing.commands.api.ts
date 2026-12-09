import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import type { GroupPricingPayload } from '../types';

const endpoints = API_ENDPOINTS.groupPricing;

export async function createGroupPricing(
  payload: GroupPricingPayload,
  signal?: AbortSignal,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(endpoints.create, payload, { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateGroupPricing(
  payload: GroupPricingPayload,
  signal?: AbortSignal,
): Promise<string> {
  try {
    const { data } = await apiClient.put<ApiResult<string>>(endpoints.update, payload, { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteGroupPricings(ids: string[], signal?: AbortSignal): Promise<void> {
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
