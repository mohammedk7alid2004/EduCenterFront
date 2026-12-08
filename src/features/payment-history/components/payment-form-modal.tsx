import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import { Button, FeedbackDialog, Icon, Input, Modal, Select } from '@/shared/components';
import { DEFAULT_BASIC_PRICE, PAYMENT_FEE_TYPE, PAYMENT_STATUS } from '../constants';
import { paymentLocalizedName } from '../utils';
import {
  usePaymentContext,
  usePaymentGrades,
  usePaymentGroups,
  usePaymentLevels,
  usePaymentStudents,
} from '../queries';
import { useChangePaymentStatus, usePayFees } from '../commands';
import { changePaymentStatusSchema, payFeesSchema } from '../schemas';
import type { FeeTypeValue, PaymentHistoryDto } from '../types';

export type PaymentFormMode = 'payFees' | 'changeStatus';

interface FormValues {
  studentId: string;
  groupId: string;
  levelId: string;
  gradeId: string;
  feeType: number;
  basicPrice: number;
  paidAmount: number;
  isLate: boolean;
}

export function PaymentFormModal({
  mode,
  record,
  onClose,
}: {
  mode: PaymentFormMode;
  record: PaymentHistoryDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const online = useOnline();
  const isPayMode = mode === 'payFees';

  const payMutation = usePayFees();
  const statusMutation = useChangePaymentStatus();
  const mutation = isPayMode ? payMutation : statusMutation;
  const [feedback, setFeedback] = useState(false);

  const schema = isPayMode ? payFeesSchema(t) : changePaymentStatusSchema(t);

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentId: record?.studentId ?? '',
      groupId: record?.groupId ?? '',
      levelId: record?.levelId ?? '',
      gradeId: record?.gradeId ?? '',
      feeType: record?.feeType ?? PAYMENT_FEE_TYPE.fullPayment,
      basicPrice: record?.basicPrice ?? DEFAULT_BASIC_PRICE,
      paidAmount: record?.paidAmount ?? (isPayMode ? DEFAULT_BASIC_PRICE : 0),
      isLate: record?.status === PAYMENT_STATUS.late,
    },
  });

  const selectedStudentId = watch('studentId');
  const selectedGroupId = watch('groupId');
  const selectedLevelId = watch('levelId');
  const selectedFeeType = watch('feeType');
  const currentPaidAmount = watch('paidAmount');

  const students = usePaymentStudents();
  const groups = usePaymentGroups();
  const levels = usePaymentLevels();
  const grades = usePaymentGrades(selectedLevelId || undefined);
  const contextQuery = usePaymentContext(
    !record ? selectedStudentId : undefined,
    !record ? selectedGroupId : undefined,
  );

  // Auto-fill level & grade when selecting a group
  useEffect(() => {
    if (record || !selectedGroupId || !groups.data) return;
    const grp = groups.data.find((g) => g.id === selectedGroupId);
    if (grp?.levelId) setValue('levelId', grp.levelId);
    if (grp?.gradeId) setValue('gradeId', grp.gradeId);
  }, [record, selectedGroupId, groups.data, setValue]);

  // Auto-fill existing payment context for newly selected student + group
  useEffect(() => {
    if (record || !contextQuery.data) return;
    const ctx = contextQuery.data;
    setValue('feeType', ctx.feeType);
    setValue('basicPrice', ctx.basicPrice || DEFAULT_BASIC_PRICE);
    if (ctx.levelId) setValue('levelId', ctx.levelId);
    if (ctx.gradeId) setValue('gradeId', ctx.gradeId);
    if (isPayMode) {
      const remaining = Math.max(0, ctx.basicPrice - ctx.paidAmount);
      setValue(
        'paidAmount',
        ctx.feeType === PAYMENT_FEE_TYPE.fullyExempt ? 0 : remaining || ctx.basicPrice,
      );
    } else {
      setValue('paidAmount', ctx.paidAmount);
    }
  }, [record, contextQuery.data, isPayMode, setValue]);

  // Zero out paid amount automatically when selecting Fully Exempt
  useEffect(() => {
    if (Number(selectedFeeType) === PAYMENT_FEE_TYPE.fullyExempt) {
      setValue('paidAmount', 0);
    }
  }, [selectedFeeType, setValue]);

  const feeTypeOptions = Object.values(PAYMENT_FEE_TYPE).map((val) => ({
    id: String(val),
    name: t(`paymentHistory.feeTypes.${val}`),
  }));

  const isFullyExempt = Number(selectedFeeType) === PAYMENT_FEE_TYPE.fullyExempt;
  const serverError = errors.root?.message;

  async function submit(values: FormValues) {
    try {
      if (isPayMode) {
        await payMutation.mutateAsync({
          id: record?.id,
          studentId: values.studentId,
          groupId: values.groupId,
          levelId: values.levelId,
          gradeId: values.gradeId,
          basicPrice: Number(values.basicPrice),
          paidAmount: Number(values.paidAmount),
          feeType: Number(values.feeType) as FeeTypeValue,
        });
      } else {
        await statusMutation.mutateAsync({
          id: record?.id,
          studentId: values.studentId,
          groupId: values.groupId,
          levelId: values.levelId,
          gradeId: values.gradeId,
          feeType: Number(values.feeType) as FeeTypeValue,
          basicPrice: Number(values.basicPrice),
          paidAmount: isFullyExempt ? 0 : Number(values.paidAmount),
          isLate:
            !isFullyExempt && Number(values.paidAmount) === 0 ? Boolean(values.isLate) : false,
        });
      }
      setFeedback(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerErrors(error, setError);
        if (error.message && Object.keys(error.fieldErrors).length === 0) {
          setError('root', { type: 'server', message: error.message });
        }
      }
    }
  }

  return (
    <>
      <Modal
        title={t(
          isPayMode ? 'paymentHistory.form.payTitle' : 'paymentHistory.form.changeStatusTitle',
        )}
        icon={isPayMode ? 'payFees' : 'paymentHistory'}
        size="form"
        onClose={onClose}
      >
        <form onSubmit={(e) => void handleSubmit(submit)(e)} className="space-y-4">
          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger"
            >
              {serverError}
            </p>
          )}

          <Controller
            control={control}
            name="studentId"
            render={({ field }) => (
              <Select
                label={t('paymentHistory.fields.studentName')}
                requiredAsterisk
                value={field.value}
                onChange={field.onChange}
                options={(students.data ?? []).map((item) => ({
                  id: item.id,
                  name: item.name,
                }))}
                placeholder={t(
                  students.isLoading ? 'common.loading' : 'paymentHistory.form.selectStudent',
                )}
                disabled={Boolean(record) || students.isLoading}
                error={errors.studentId?.message}
              />
            )}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="groupId"
              render={({ field }) => (
                <Select
                  label={t('paymentHistory.fields.groupName')}
                  requiredAsterisk
                  value={field.value}
                  onChange={field.onChange}
                  options={(groups.data ?? []).map((item) => ({
                    id: item.id,
                    name: item.name,
                  }))}
                  placeholder={t(
                    groups.isLoading ? 'common.loading' : 'paymentHistory.form.selectGroup',
                  )}
                  disabled={Boolean(record) || groups.isLoading}
                  error={errors.groupId?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="feeType"
              render={({ field }) => (
                <Select
                  label={t('paymentHistory.fields.payingStatus')}
                  requiredAsterisk={!isPayMode}
                  value={String(field.value)}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  options={feeTypeOptions}
                  placeholder={t('paymentHistory.form.selectPayingStatus')}
                  disabled={isPayMode}
                  error={errors.feeType?.message}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              control={control}
              name="levelId"
              render={({ field }) => (
                <Select
                  label={t('paymentHistory.fields.level')}
                  requiredAsterisk
                  value={field.value}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                    setValue('gradeId', '');
                  }}
                  options={(levels.data ?? []).map((item) => ({
                    id: item.id,
                    name: paymentLocalizedName(item.name, i18n.language),
                  }))}
                  placeholder={t(
                    levels.isLoading ? 'common.loading' : 'paymentHistory.form.selectLevel',
                  )}
                  disabled={levels.isLoading}
                  error={errors.levelId?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="gradeId"
              render={({ field }) => (
                <Select
                  label={t('paymentHistory.fields.grade')}
                  requiredAsterisk
                  value={field.value}
                  onChange={field.onChange}
                  options={(grades.data ?? []).map((item) => ({
                    id: item.id,
                    name: paymentLocalizedName(item.name, i18n.language),
                  }))}
                  placeholder={t(
                    selectedLevelId && grades.isLoading
                      ? 'common.loading'
                      : 'paymentHistory.form.selectGrade',
                  )}
                  disabled={!selectedLevelId || grades.isLoading}
                  error={errors.gradeId?.message}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={`${t('paymentHistory.fields.basicPrice')} (${t('paymentHistory.currency')})`}
              type="number"
              min="1"
              step="any"
              placeholder={t('paymentHistory.form.basicPricePlaceholder')}
              {...register('basicPrice', { valueAsNumber: true })}
              error={errors.basicPrice?.message}
            />

            <Input
              label={`${t('paymentHistory.fields.paid')} (${t('paymentHistory.currency')})`}
              requiredAsterisk
              type="number"
              min="0"
              step="any"
              disabled={isFullyExempt}
              placeholder={t('paymentHistory.form.paidPlaceholder')}
              {...register('paidAmount', { valueAsNumber: true })}
              error={errors.paidAmount?.message}
            />
          </div>

          {!isPayMode && !isFullyExempt && Number(currentPaidAmount) === 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                {...register('isLate')}
                className="design-checkbox size-4 cursor-pointer appearance-none rounded border border-muted checked:border-primary checked:bg-primary"
              />
              <span>{t('paymentHistory.form.markAsLate')}</span>
            </label>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="border border-primary/40 text-primary hover:bg-primary/5"
            >
              {t('common.cancel')}
              <Icon name="close" className="size-4" />
            </Button>
            <Button type="submit" disabled={!online || mutation.isPending}>
              {t(isPayMode ? 'paymentHistory.form.paySubmit' : 'paymentHistory.form.saveSubmit')}
              <Icon name="check" className="size-4" />
            </Button>
          </div>
        </form>
      </Modal>

      {feedback && (
        <FeedbackDialog
          title={t(
            isPayMode ? 'paymentHistory.form.payTitle' : 'paymentHistory.form.changeStatusTitle',
          )}
          description={t(
            isPayMode ? 'paymentHistory.feedback.paid' : 'paymentHistory.feedback.statusUpdated',
          )}
          onClose={() => {
            setFeedback(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
