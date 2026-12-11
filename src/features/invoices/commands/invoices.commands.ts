import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, assertApiSuccess, normalizeApiError, type ApiError } from '@/shared/api';
import { API_ENDPOINTS, QUERY_KEYS } from '@/shared/constants';
import type { ApiResult } from '@/shared/types';
import type { CreateInvoicePayload } from '../types/invoices.types';

async function createInvoice(payload: CreateInvoicePayload, signal?: AbortSignal) {
  try {
    const { data } = await apiClient.post<ApiResult<string>>(
      API_ENDPOINTS.invoices.create,
      payload,
      {
        signal,
      },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export function useCreateInvoice() {
  const client = useQueryClient();
  return useMutation<string, ApiError, CreateInvoicePayload>({
    mutationFn: (payload) => createInvoice(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.invoices }),
  });
}

async function removeInvoice(id: string, signal?: AbortSignal) {
  try {
    const { data } = await apiClient.delete<ApiResult<string>>(API_ENDPOINTS.invoices.remove(id), {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export function useDeleteInvoice() {
  const client = useQueryClient();
  return useMutation<string, ApiError, string>({
    mutationFn: (id) => removeInvoice(id),
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.invoices }),
  });
}
