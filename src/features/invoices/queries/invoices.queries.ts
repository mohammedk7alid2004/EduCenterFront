import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient, assertApiSuccess, normalizeApiError, type ApiError } from '@/shared/api';
import { API_ENDPOINTS, QUERY_KEYS } from '@/shared/constants';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type { InvoiceDetails, InvoiceFilters, InvoiceSummary } from '../types/invoices.types';

async function fetchInvoices(filters: InvoiceFilters, signal: AbortSignal) {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<InvoiceSummary>>>(
      API_ENDPOINTS.invoices.list,
      {
        signal,
        params: {
          Search: filters.name,
          PageNumber: filters.pageNumber,
          PageSize: filters.pageSize,
          Repetition: filters.repetition,
          Party: filters.party,
        },
      },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

async function fetchInvoice(id: string, signal: AbortSignal) {
  try {
    const { data } = await apiClient.get<ApiResult<InvoiceDetails>>(
      API_ENDPOINTS.invoices.detail(id),
      { signal },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export function useInvoices(filters: InvoiceFilters) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<InvoiceSummary>, ApiError>({
    queryKey: [...QUERY_KEYS.invoices, i18n.language, filters],
    queryFn: ({ signal }) => fetchInvoices(filters, signal),
  });
}

export function useInvoice(id: string) {
  const { i18n } = useTranslation();
  return useQuery<InvoiceDetails, ApiError>({
    queryKey: [...QUERY_KEYS.invoices, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchInvoice(id, signal),
  });
}
