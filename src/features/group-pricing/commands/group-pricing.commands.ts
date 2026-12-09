import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import {
  createGroupPricing,
  deleteGroupPricings,
  updateGroupPricing,
} from './group-pricing.commands.api';
import type { GroupPricingPayload } from '../types';

function useInvalidateGroupPricings() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.groupPricing });
  };
}

export function useCreateGroupPricing() {
  const invalidate = useInvalidateGroupPricings();
  return useMutation({
    mutationFn: (payload: GroupPricingPayload) => createGroupPricing(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateGroupPricing() {
  const invalidate = useInvalidateGroupPricings();
  return useMutation({
    mutationFn: (payload: GroupPricingPayload) => updateGroupPricing(payload),
    onSuccess: invalidate,
  });
}

export function useDeleteGroupPricings() {
  const invalidate = useInvalidateGroupPricings();
  return useMutation({
    mutationFn: (ids: string[]) => deleteGroupPricings(ids),
    onSuccess: invalidate,
  });
}
