import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import { createGeoItem, deleteGeoItems, toggleGeoStatus, updateGeoItem } from './geography.commands.api';
import type { GeoEntityConfig } from '../config';
import type { GeoValues } from '../types';

export function useCreateGeoItem(config: GeoEntityConfig) {
  const client = useQueryClient();
  return useMutation<void, ApiError, GeoValues>({
    mutationFn: (values) => createGeoItem(config, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.geography });
    },
  });
}

export function useUpdateGeoItem(config: GeoEntityConfig, id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, GeoValues>({
    mutationFn: (values) => updateGeoItem(config, id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.geography });
    },
  });
}

export function useDeleteGeoItems(config: GeoEntityConfig) {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteGeoItems(config, ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.geography });
    },
  });
}

export function useToggleGeoStatus(config: GeoEntityConfig) {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleGeoStatus(config, id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.geography });
    },
  });
}
