import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { ExcelImportResult } from '@/shared/types';
import type { CareerFieldFilters, CareerFieldValues } from '../types';
import {
  createCareerField,
  deleteCareerFields,
  exportCareerFields,
  fetchCareerFieldTemplate,
  importCareerFields,
  toggleCareerFieldStatus,
  updateCareerField,
} from './career-fields.commands.api';

export function useCreateCareerField() {
  const client = useQueryClient();
  return useMutation<void, ApiError, CareerFieldValues>({
    mutationFn: (values) => createCareerField(values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.careerFields });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useUpdateCareerField(id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, CareerFieldValues>({
    mutationFn: (values) => updateCareerField(id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.careerFields });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useDeleteCareerFields() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteCareerFields(ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.careerFields });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useToggleCareerFieldStatus() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleCareerFieldStatus(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.careerFields });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}

export function useCareerFieldsExport() {
  return useMutation<Blob, ApiError, CareerFieldFilters>({
    mutationFn: (filters) => exportCareerFields(filters),
  });
}

export function useCareerFieldTemplate() {
  return useMutation<Blob, ApiError, void>({
    mutationFn: () => fetchCareerFieldTemplate(),
  });
}

export function useImportCareerFields() {
  const client = useQueryClient();
  return useMutation<ExcelImportResult, ApiError, File>({
    mutationFn: (file) => importCareerFields(file),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.careerFields });
      void client.invalidateQueries({ queryKey: QUERY_KEYS.ourTeam });
    },
  });
}
