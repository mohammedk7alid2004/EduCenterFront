import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { BannerValues } from '../types';
import {
  createBanner,
  deleteBanners,
  toggleBannerStatus,
  updateBanner,
} from './banners.commands.api';

export function useCreateBanner() {
  const client = useQueryClient();
  return useMutation<void, ApiError, BannerValues>({
    mutationFn: (values) => createBanner(values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.banners });
    },
  });
}

export function useUpdateBanner(id: string) {
  const client = useQueryClient();
  return useMutation<void, ApiError, BannerValues>({
    mutationFn: (values) => updateBanner(id, values),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.banners });
    },
  });
}

export function useDeleteBanners() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deleteBanners(ids),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.banners });
    },
  });
}

export function useToggleBannerStatus() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => toggleBannerStatus(id),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: QUERY_KEYS.banners });
    },
  });
}
