import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult } from '@/shared/types';
import type { ChangePaymentStatusPayload, PayFeesPayload } from '../types';

const endpoints = API_ENDPOINTS.paymentHistory;

export async function payFees(payload: PayFeesPayload, signal?: AbortSignal): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(endpoints.payFees, payload, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function changePaymentStatus(
  payload: ChangePaymentStatusPayload,
  signal?: AbortSignal,
): Promise<string> {
  try {
    const { data } = await apiClient.put<ApiResult<string>>(endpoints.changeStatus, payload, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deletePaymentHistories(ids: string[], signal?: AbortSignal): Promise<void> {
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
