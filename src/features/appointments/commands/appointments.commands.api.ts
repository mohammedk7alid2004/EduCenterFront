import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError, unwrapExcelBlob } from '@/shared/api';
import type { ApiResult, ExcelImportResult } from '@/shared/types';
import { APPOINTMENT_TYPE } from '../constants';
import type { AppointmentFilters, AppointmentValues } from '../types';

const endpoints = API_ENDPOINTS.appointments;

export async function saveAppointment(
  values: AppointmentValues,
  id?: string,
  signal?: AbortSignal,
): Promise<void> {
  // A special appointment keeps every time in its appointments list, so no Start/End is sent for it:
  // the API builds the whole group from that list alone. A regular one keeps its single range.
  const toApiTime = (time: string) => `${time.slice(0, 5)}:00`;
  const { startTime, endTime, slots, ...rest } = values;
  const payload =
    values.type === APPOINTMENT_TYPE.special
      ? {
          ...rest,
          slots: slots.map((slot) => ({
            startTime: toApiTime(slot.startTime),
            endTime: toApiTime(slot.endTime),
          })),
        }
      : {
          ...rest,
          startTime: toApiTime(startTime),
          endTime: toApiTime(endTime),
          slots: [],
        };
  try {
    const { data } = id
      ? await apiClient.put<ApiResult<boolean>>(endpoints.update, { id, ...payload }, { signal })
      : await apiClient.post<ApiResult<string>>(endpoints.create, payload, { signal });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deleteAppointments(ids: string[], signal?: AbortSignal): Promise<void> {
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

export async function setAppointmentStatus(
  id: string,
  status: number,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const { data } = await apiClient.patch<ApiResult<boolean>>(endpoints.setStatus(id), null, {
      params: { status },
      signal,
    });
    assertApiSuccess(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function exportAppointments(
  filters: AppointmentFilters,
  signal?: AbortSignal,
): Promise<Blob> {
  try {
    const { data } = await apiClient.get<Blob>(endpoints.export, {
      responseType: 'blob',
      signal,
      params: {
        Search: filters.name,
        IsActive: filters.isActive,
        SubjectId: filters.subjectId,
        TeacherId: filters.teacherId,
        ClassroomId: filters.classroomId,
      },
    });
    return await unwrapExcelBlob(data);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchAppointmentTemplate(signal?: AbortSignal): Promise<Blob> {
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

export async function importAppointments(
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
