import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import { Button, FeedbackDialog, Icon, Input, Modal, Select } from '@/shared/components';
import {
  DEFAULT_BASIC_PRICE,
  EXEMPTION_BEARER,
  PAYMENT_FEE_TYPE,
  PAYMENT_STATUS,
} from '../constants';
import { formatCurrencyEgp, paymentLocalizedName } from '../utils';
import {
  usePaymentContext,
  usePaymentGrades,
  usePaymentGroups,
  usePaymentLevels,
  usePaymentStudents,
} from '../queries';
import { useChangePaymentStatus, usePayFees } from '../commands';
import { changePaymentStatusSchema, payFeesSchema } from '../schemas';
import type { ExemptionBearerValue, FeeTypeValue, PaymentHistoryDto } from '../types';

export type PaymentFormMode = 'payFees' | 'changeStatus';

interface FormValues {
  studentId: string;
  groupId: string;
  levelId: string;
  gradeId: string;
  feeType: number;
  exemptionBearer?: number;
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
      exemptionBearer: record?.exemptionBearer ?? undefined,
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
  const currentBasicPrice = watch('basicPrice');
  const selectedBearer = watch('exemptionBearer');

  const students = usePaymentStudents();
  // A new payment starts from the student, so the group list is only the groups he is enrolled in.
  // Editing an existing record keeps the full list so that record's own group still resolves.
  const groups = usePaymentGroups(
    record ? undefined : selectedStudentId,
    Boolean(record) || Boolean(selectedStudentId),
  );
  const levels = usePaymentLevels();
  const grades = usePaymentGrades(selectedLevelId || undefined);
  const contextQuery = usePaymentContext(
    !record ? selectedStudentId : undefined,
    !record ? selectedGroupId : undefined,
  );

  const selectedGradeId = watch('gradeId');
  const selectedGroup = groups.data?.find((group) => group.id === selectedGroupId);
  const selectedLevel = levels.data?.find((level) => level.id === selectedLevelId);
  const selectedGrade = grades.data?.find((grade) => grade.id === selectedGradeId);
  const levelOptions = selectedLevel
    ? [{ id: selectedLevel.id, name: paymentLocalizedName(selectedLevel.name, i18n.language) }]
    : [];
  const gradeOptions = selectedGrade
    ? [{ id: selectedGrade.id, name: paymentLocalizedName(selectedGrade.name, i18n.language) }]
    : [];
  const hasNoEnrolledGroups =
    !record && Boolean(selectedStudentId) && !groups.isLoading && (groups.data?.length ?? 0) === 0;
  // The API refuses a payment whose group has no level and grade, so say it here instead of
  // letting the form fail on submit.
  const groupHasNoEducation =
    Boolean(selectedGroup) && (!selectedGroup?.levelId || !selectedGroup?.gradeId);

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
    setValue('exemptionBearer', ctx.exemptionBearer ?? undefined);
    setValue('basicPrice', ctx.basicPrice || DEFAULT_BASIC_PRICE);
    if (ctx.levelId) setValue('levelId', ctx.levelId);
    if (ctx.gradeId) setValue('gradeId', ctx.gradeId);
    if (isPayMode) {
      const remaining = Math.max(0, ctx.basicPrice - ctx.paidAmount);
      setValue(
        'paidAmount',
        ctx.feeType === PAYMENT_FEE_TYPE.exempt && remaining === 0
          ? 0
          : remaining || ctx.basicPrice,
      );
    } else {
      setValue('paidAmount', ctx.paidAmount);
    }
  }, [record, contextQuery.data, isPayMode, setValue]);

  // Choosing exemption starts from "pays nothing" unless the record already had a partial payment.
  useEffect(() => {
    if (Number(selectedFeeType) !== PAYMENT_FEE_TYPE.exempt) return;
    const basic = Number(currentBasicPrice) || 0;
    if (Number(currentPaidAmount) >= basic) setValue('paidAmount', 0);
  }, [selectedFeeType, currentBasicPrice, currentPaidAmount, setValue]);

  // Full payment means he paid the whole base price, so the paid amount follows it, including
  // when a different group changes the base price. Partial payment is the exemption case, where
  // the paid amount stays the user's to type.
  useEffect(() => {
    if (isPayMode) return;
    if (Number(selectedFeeType) !== PAYMENT_FEE_TYPE.fullPayment) return;
    const basic = Number(currentBasicPrice) || 0;
    if (Number(currentPaidAmount) === basic) return;
    setValue('paidAmount', basic, { shouldValidate: true });
  }, [isPayMode, selectedFeeType, currentBasicPrice, currentPaidAmount, setValue]);

  const feeTypeOptions = Object.values(PAYMENT_FEE_TYPE).map((val) => ({
    id: String(val),
    name: t(`paymentHistory.feeTypes.${val}`),
  }));

  const bearerOptions = Object.values(EXEMPTION_BEARER).map((val) => ({
    id: String(val),
    name: t(`paymentHistory.exemptionBearers.${val}`),
  }));

  const isExempt = Number(selectedFeeType) === PAYMENT_FEE_TYPE.exempt;
  const isFullPayment = Number(selectedFeeType) === PAYMENT_FEE_TYPE.fullPayment;
  // A full payment's paid amount is derived from the base price, so it is not typed by hand.
  const paidLocked = !isPayMode && isFullPayment;
  const basicPrice = Number(currentBasicPrice) || 0;
  const paidAmount = Number(currentPaidAmount) || 0;
  const exemptionAmount = isExempt ? Math.max(0, basicPrice - Math.min(paidAmount, basicPrice)) : 0;
  const bearerHint = selectedBearer
    ? t(`paymentHistory.form.bearerHints.${selectedBearer}`)
    : '';
  const serverError = errors.root?.message;

  async function submit(values: FormValues) {
    try {
      // A full payment is the whole base price; the disabled field may not be part of the form
      // values, so send the base price explicitly.
      const paidAmountToSend =
        !isPayMode && isFullPayment
          ? Number(values.basicPrice)
          : Number(values.paidAmount);
      if (isPayMode) {
        await payMutation.mutateAsync({
          id: record?.id,
          studentId: values.studentId,
          groupId: values.groupId,
          levelId: values.levelId,
          gradeId: values.gradeId,
          basicPrice: Number(values.basicPrice),
          paidAmount: paidAmountToSend,
          feeType: Number(values.feeType) as FeeTypeValue,
          exemptionBearer: isExempt
            ? (Number(values.exemptionBearer) as ExemptionBearerValue)
            : undefined,
        });
      } else {
        await statusMutation.mutateAsync({
          id: record?.id,
          studentId: values.studentId,
          groupId: values.groupId,
          levelId: values.levelId,
          gradeId: values.gradeId,
          feeType: Number(values.feeType) as FeeTypeValue,
          exemptionBearer: isExempt
            ? (Number(values.exemptionBearer) as ExemptionBearerValue)
            : undefined,
          basicPrice: Number(values.basicPrice),
          paidAmount: paidAmountToSend,
          isLate: !isExempt && paidAmountToSend === 0 ? Boolean(values.isLate) : false,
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
                id="payment-student"
                label={t('paymentHistory.fields.studentName')}
                requiredAsterisk
                value={field.value}
                onChange={(event) => {
                  field.onChange(event);
                  setValue('groupId', '');
                  setValue('levelId', '');
                  setValue('gradeId', '');
                }}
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
                  id="payment-group"
                  label={t('paymentHistory.fields.groupName')}
                  requiredAsterisk
                  value={field.value}
                  onChange={field.onChange}
                  options={(groups.data ?? []).map((item) => ({
                    id: item.id,
                    name: item.name,
                  }))}
                  placeholder={t(
                    !selectedStudentId
                      ? 'paymentHistory.form.selectStudentFirst'
                      : groups.isLoading
                        ? 'common.loading'
                        : 'paymentHistory.form.selectGroup',
                  )}
                  disabled={
                    Boolean(record) || !selectedStudentId || groups.isLoading || hasNoEnrolledGroups
                  }
                  error={errors.groupId?.message}
                />
              )}
            />

            {hasNoEnrolledGroups && (
              <p
                role="status"
                className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning sm:col-span-2"
              >
                {t('paymentHistory.form.noGroups')}
              </p>
            )}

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
                  id="payment-level"
                  label={t('paymentHistory.fields.level')}
                  value={field.value}
                  options={levelOptions}
                  placeholder={t(
                    levels.isLoading ? 'common.loading' : 'paymentHistory.form.autoFromGroup',
                  )}
                  disabled
                  error={errors.levelId?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="gradeId"
              render={({ field }) => (
                <Select
                  id="payment-grade"
                  label={t('paymentHistory.fields.grade')}
                  value={field.value}
                  options={gradeOptions}
                  placeholder={t(
                    selectedLevelId && grades.isLoading
                      ? 'common.loading'
                      : 'paymentHistory.form.autoFromGroup',
                  )}
                  disabled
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
              readOnly
              tabIndex={-1}
              aria-readonly
              className="cursor-not-allowed opacity-50 focus:border-muted/60 focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              {...register('basicPrice', { valueAsNumber: true })}
              error={errors.basicPrice?.message}
            />

            <Input
              label={`${t('paymentHistory.fields.paidAmount')} (${t('paymentHistory.currency')})`}
              requiredAsterisk
              type="number"
              min="0"
              step="any"
              placeholder={t('paymentHistory.form.paidPlaceholder')}
              {...register('paidAmount', { valueAsNumber: true })}
              disabled={paidLocked}
              className={
                paidLocked
                  ? 'cursor-not-allowed opacity-50 focus:border-muted/60 focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
                  : undefined
              }
              error={errors.paidAmount?.message}
            />
          </div>

          {isExempt && (
            <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
              <p className="text-xs text-muted">{t('paymentHistory.form.exemptHint')}</p>
              <p className="text-sm font-medium text-foreground">
                {t('paymentHistory.form.exemptionPreview', {
                  amount: formatCurrencyEgp(exemptionAmount, t('paymentHistory.currency')),
                })}
              </p>
            </div>
          )}

          {isExempt && (
            <div className="space-y-2">
              <Controller
                control={control}
                name="exemptionBearer"
                render={({ field }) => (
                  <Select
                    id="payment-exemption-bearer"
                    label={t('paymentHistory.fields.exemptionBearer')}
                    requiredAsterisk
                    value={field.value ? String(field.value) : ''}
                    onChange={(event) =>
                      field.onChange(event.target.value ? Number(event.target.value) : undefined)
                    }
                    options={bearerOptions}
                    placeholder={t('paymentHistory.form.selectBearer')}
                    error={errors.exemptionBearer?.message}
                  />
                )}
              />
              {bearerHint && <p className="text-xs text-muted">{bearerHint}</p>}
            </div>
          )}

          {!isPayMode && !isExempt && Number(currentPaidAmount) === 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                {...register('isLate')}
                className="design-checkbox size-4 cursor-pointer appearance-none rounded border border-muted checked:border-primary checked:bg-primary"
              />
              <span>{t('paymentHistory.form.markAsLate')}</span>
            </label>
          )}

          {groupHasNoEducation && (
            <p
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger"
            >
              {t('paymentHistory.form.groupMissingEducation')}
            </p>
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
            <Button
              type="submit"
              disabled={
                !online || mutation.isPending || hasNoEnrolledGroups || groupHasNoEducation
              }
            >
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
