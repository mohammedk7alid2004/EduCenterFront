import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { MaterialValues } from '../types';
import {
  createMaterial,
  deleteMaterials,
  toggleMaterialStatus,
  updateMaterial,
} from './materials.commands.api';

export function useCreateMaterial() {
  const client = useQueryClient();
  return useMutation<void, ApiError, MaterialValues>({
    mutationFn: (values) => createMaterial(values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.materials });
    },
  });
}

export function useUpdateMaterial(id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, MaterialValues>({
    mutationFn: (values) => updateMaterial(id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.materials });
    },
  });
}

export function useDeleteMaterials() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteMaterials(ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.materials });
    },
  });
}

export function useToggleMaterialStatus() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleMaterialStatus(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.materials });
    },
  });
}
