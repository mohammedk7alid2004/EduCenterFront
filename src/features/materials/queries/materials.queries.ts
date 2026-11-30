import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import {
  fetchMaterial,
  fetchMaterialGrades,
  fetchMaterialGroups,
  fetchMaterialLevels,
  fetchMaterials,
  fetchMaterialSubjects,
  fetchMaterialTeachers,
} from './materials.queries.api';
import type {
  MaterialDto,
  MaterialGroupOption,
  MaterialSelectOption,
  MaterialTeacherOption,
  MaterialsFilters,
} from '../types';

export function useMaterials(filters: MaterialsFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<MaterialDto>, ApiError>({
    queryKey: [...QUERY_KEYS.materials, i18n.language, filters],
    queryFn: ({ signal }) => fetchMaterials(filters, signal),
    enabled,
  });
}

export function useMaterial(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<MaterialDto, ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchMaterial(id!, signal),
    enabled: Boolean(id),
  });
}

export function useMaterialGroups() {
  const { i18n } = useTranslation();
  return useQuery<MaterialGroupOption[], ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.options, 'groups', i18n.language],
    queryFn: ({ signal }) => fetchMaterialGroups(signal),
  });
}

export function useMaterialLevels() {
  const { i18n } = useTranslation();
  return useQuery<MaterialSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.options, 'levels', i18n.language],
    queryFn: ({ signal }) => fetchMaterialLevels(signal),
  });
}

export function useMaterialGrades(levelId?: string) {
  const { i18n } = useTranslation();
  return useQuery<MaterialSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.options, 'grades', i18n.language, levelId],
    queryFn: ({ signal }) => fetchMaterialGrades(levelId, signal),
    enabled: Boolean(levelId),
  });
}

export function useMaterialSubjects() {
  const { i18n } = useTranslation();
  return useQuery<MaterialSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.options, 'subjects', i18n.language],
    queryFn: ({ signal }) => fetchMaterialSubjects(signal),
  });
}

export function useMaterialTeachers(subjectId?: string) {
  const { i18n } = useTranslation();
  return useQuery<MaterialTeacherOption[], ApiError>({
    queryKey: [...QUERY_KEYS.materials, QUERY_KEYS.options, 'teachers', i18n.language, subjectId],
    queryFn: ({ signal }) => fetchMaterialTeachers(subjectId, signal),
  });
}
