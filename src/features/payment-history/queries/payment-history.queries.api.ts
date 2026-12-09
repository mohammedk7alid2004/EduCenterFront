import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type {
  PaymentContextDto,
  PaymentGroupOption,
  PaymentHistoriesFilters,
  PaymentHistoryDto,
  PaymentSelectOption,
  PaymentStudentOption,
  PaymentTeacherOption,
} from '../types';

const endpoints = API_ENDPOINTS.paymentHistory;

export async function fetchPaymentHistories(
  filters: PaymentHistoriesFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<PaymentHistoryDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<PaymentHistoryDto>>>(
      endpoints.getAll,
      {
        signal,
        params: {
          Search: filters.name,
          PageNumber: filters.pageNumber,
          PageSize: filters.pageSize,
          IsActive: filters.isActive,
          StudentId: filters.studentId,
          GroupId: filters.groupId,
          LevelId: filters.levelId,
          GradeId: filters.gradeId,
          SubjectId: filters.subjectId,
          TeacherId: filters.teacherId,
          FeeType: filters.feeType,
          Status: filters.status,
          OnlyExempted: filters.onlyExempted,
        },
      },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentHistory(
  id: string,
  signal?: AbortSignal,
): Promise<PaymentHistoryDto> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentHistoryDto>>(endpoints.detail(id), {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentContext(
  studentId: string,
  groupId: string,
  signal?: AbortSignal,
): Promise<PaymentContextDto> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentContextDto>>(endpoints.context, {
      signal,
      params: { studentId, groupId },
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentStudents(signal?: AbortSignal): Promise<PaymentStudentOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentStudentOption[]>>(endpoints.students, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentGroups(
  studentId?: string,
  signal?: AbortSignal,
): Promise<PaymentGroupOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentGroupOption[]>>(endpoints.groups, {
      signal,
      params: studentId ? { studentId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentLevels(signal?: AbortSignal): Promise<PaymentSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentSelectOption[]>>(endpoints.levels, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentGrades(
  levelId?: string,
  signal?: AbortSignal,
): Promise<PaymentSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentSelectOption[]>>(endpoints.grades, {
      signal,
      params: levelId ? { parentId: levelId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentSubjects(signal?: AbortSignal): Promise<PaymentSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentSelectOption[]>>(endpoints.subjects, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchPaymentTeachers(
  subjectId?: string,
  signal?: AbortSignal,
): Promise<PaymentTeacherOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<PaymentTeacherOption[]>>(endpoints.teachers, {
      signal,
      params: subjectId ? { subjectId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
