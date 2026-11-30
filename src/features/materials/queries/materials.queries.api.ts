import { API_ENDPOINTS } from '@/shared/constants';
import { apiClient, assertApiSuccess, normalizeApiError } from '@/shared/api';
import type { ApiResult, PaginatedResult } from '@/shared/types';
import type {
  MaterialDto,
  MaterialGroupOption,
  MaterialSelectOption,
  MaterialTeacherOption,
  MaterialsFilters,
} from '../types';

const endpoints = API_ENDPOINTS.materials;

export async function fetchMaterials(
  filters: MaterialsFilters,
  signal?: AbortSignal,
): Promise<PaginatedResult<MaterialDto>> {
  try {
    const { data } = await apiClient.get<ApiResult<PaginatedResult<MaterialDto>>>(
      endpoints.getAll,
      {
        signal,
        params: {
          Search: filters.name,
          PageNumber: filters.pageNumber,
          PageSize: filters.pageSize,
          IsActive: filters.isActive,
          GroupId: filters.groupId,
          LevelId: filters.levelId,
          GradeId: filters.gradeId,
          SubjectId: filters.subjectId,
          TeacherId: filters.teacherId,
          FileType: filters.fileType,
        },
      },
    );
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterial(id: string, signal?: AbortSignal): Promise<MaterialDto> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialDto>>(endpoints.detail(id), { signal });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterialGroups(signal?: AbortSignal): Promise<MaterialGroupOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialGroupOption[]>>(endpoints.groups, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterialLevels(signal?: AbortSignal): Promise<MaterialSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialSelectOption[]>>(endpoints.levels, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterialGrades(
  levelId?: string,
  signal?: AbortSignal,
): Promise<MaterialSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialSelectOption[]>>(endpoints.grades, {
      signal,
      params: levelId ? { parentId: levelId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterialSubjects(signal?: AbortSignal): Promise<MaterialSelectOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialSelectOption[]>>(endpoints.subjects, {
      signal,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchMaterialTeachers(
  subjectId?: string,
  signal?: AbortSignal,
): Promise<MaterialTeacherOption[]> {
  try {
    const { data } = await apiClient.get<ApiResult<MaterialTeacherOption[]>>(endpoints.teachers, {
      signal,
      params: subjectId ? { subjectId } : undefined,
    });
    assertApiSuccess(data);
    return data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
