import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { CenterValues } from '../types';
import { createCenter, deleteCenters, toggleCenterStatus, updateCenter } from './centers.commands.api';

export function useCreateCenter() {
  const client = useQueryClient();
  return useMutation<void, ApiError, CenterValues>({
    mutationFn: (values) => createCenter(values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.centers });
    },
  });
}

export function useUpdateCenter(id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, CenterValues>({
    mutationFn: (values) => updateCenter(id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.centers });
    },
  });
}

export function useDeleteCenters() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteCenters(ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.centers });
    },
  });
}

export function useToggleCenterStatus() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleCenterStatus(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.centers });
    },
  });
}
