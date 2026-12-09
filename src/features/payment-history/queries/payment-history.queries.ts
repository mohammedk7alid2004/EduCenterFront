import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/shared/constants';
import type { ApiError } from '@/shared/api';
import type { PaginatedResult } from '@/shared/types';
import {
  fetchPaymentContext,
  fetchPaymentGrades,
  fetchPaymentGroups,
  fetchPaymentHistories,
  fetchPaymentHistory,
  fetchPaymentLevels,
  fetchPaymentStudents,
  fetchPaymentSubjects,
  fetchPaymentTeachers,
} from './payment-history.queries.api';
import type {
  PaymentContextDto,
  PaymentGroupOption,
  PaymentHistoriesFilters,
  PaymentHistoryDto,
  PaymentSelectOption,
  PaymentStudentOption,
  PaymentTeacherOption,
} from '../types';

export function usePaymentHistories(filters: PaymentHistoriesFilters, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaginatedResult<PaymentHistoryDto>, ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, i18n.language, filters],
    queryFn: ({ signal }) => fetchPaymentHistories(filters, signal),
    enabled,
  });
}

export function usePaymentHistory(id?: string) {
  const { i18n } = useTranslation();
  return useQuery<PaymentHistoryDto, ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, QUERY_KEYS.detail, i18n.language, id],
    queryFn: ({ signal }) => fetchPaymentHistory(id!, signal),
    enabled: Boolean(id),
  });
}

export function usePaymentContext(studentId?: string, groupId?: string) {
  return useQuery<PaymentContextDto, ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, 'context', studentId, groupId],
    queryFn: ({ signal }) => fetchPaymentContext(studentId!, groupId!, signal),
    enabled: Boolean(studentId && groupId),
  });
}

export function usePaymentStudents() {
  const { i18n } = useTranslation();
  return useQuery<PaymentStudentOption[], ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, QUERY_KEYS.options, 'students', i18n.language],
    queryFn: ({ signal }) => fetchPaymentStudents(signal),
  });
}

/**
 * Group options for the payment screens. Pass a studentId to get only the groups that student is
 * enrolled in, which is what the pay form needs; leave it out for the full list the filters use.
 */
export function usePaymentGroups(studentId?: string, enabled = true) {
  const { i18n } = useTranslation();
  return useQuery<PaymentGroupOption[], ApiError>({
    queryKey: [
      ...QUERY_KEYS.paymentHistory,
      QUERY_KEYS.options,
      'groups',
      i18n.language,
      studentId,
    ],
    queryFn: ({ signal }) => fetchPaymentGroups(studentId, signal),
    enabled,
  });
}

export function usePaymentLevels() {
  const { i18n } = useTranslation();
  return useQuery<PaymentSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, QUERY_KEYS.options, 'levels', i18n.language],
    queryFn: ({ signal }) => fetchPaymentLevels(signal),
  });
}

export function usePaymentGrades(levelId?: string) {
  const { i18n } = useTranslation();
  return useQuery<PaymentSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, QUERY_KEYS.options, 'grades', i18n.language, levelId],
    queryFn: ({ signal }) => fetchPaymentGrades(levelId, signal),
    enabled: Boolean(levelId),
  });
}

export function usePaymentSubjects() {
  const { i18n } = useTranslation();
  return useQuery<PaymentSelectOption[], ApiError>({
    queryKey: [...QUERY_KEYS.paymentHistory, QUERY_KEYS.options, 'subjects', i18n.language],
    queryFn: ({ signal }) => fetchPaymentSubjects(signal),
  });
}

export function usePaymentTeachers(subjectId?: string) {
  const { i18n } = useTranslation();
  return useQuery<PaymentTeacherOption[], ApiError>({
    queryKey: [
      ...QUERY_KEYS.paymentHistory,
      QUERY_KEYS.options,
      'teachers',
      i18n.language,
      subjectId,
    ],
    queryFn: ({ signal }) => fetchPaymentTeachers(subjectId, signal),
  });
}
