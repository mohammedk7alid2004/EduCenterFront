import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import {
  changePaymentStatus,
  deletePaymentHistories,
  payFees,
} from './payment-history.commands.api';
import type { ChangePaymentStatusPayload, PayFeesPayload } from '../types';

export function usePayFees() {
  const client = useQueryClient();
  return useMutation<string, ApiError, PayFeesPayload>({
    mutationFn: (payload) => payFees(payload),
    onSuccess: () => void client.invalidateQueries({ queryKey: QUERY_KEYS.paymentHistory }),
  });
}

export function useChangePaymentStatus() {
  const client = useQueryClient();
  return useMutation<string, ApiError, ChangePaymentStatusPayload>({
    mutationFn: (payload) => changePaymentStatus(payload),
    onSuccess: () => void client.invalidateQueries({ queryKey: QUERY_KEYS.paymentHistory }),
  });
}

export function useDeletePaymentHistories() {
  const client = useQueryClient();
  return useMutation<void, ApiError, string[]>({
    mutationFn: (ids) => deletePaymentHistories(ids),
    onSuccess: () => void client.invalidateQueries({ queryKey: QUERY_KEYS.paymentHistory }),
  });
}
