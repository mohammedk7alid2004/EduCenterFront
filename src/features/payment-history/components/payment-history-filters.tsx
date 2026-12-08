import { useTranslation } from 'react-i18next';
import { Button, ErrorState, Select } from '@/shared/components';
import { PAYMENT_FEE_TYPE, PAYMENT_STATUS } from '../constants';
import { paymentLocalizedName } from '../utils';
import {
  usePaymentGrades,
  usePaymentGroups,
  usePaymentLevels,
  usePaymentSubjects,
  usePaymentTeachers,
} from '../queries';

export function PaymentHistoryFilters({
  group,
  level,
  grade,
  subject,
  teacher,
  feeType,
  status,
  onlyExempted,
  onChange,
  onClear,
}: {
  group: string;
  level: string;
  grade: string;
  subject: string;
  teacher: string;
  feeType: string;
  status: string;
  onlyExempted: boolean;
  onChange: (
    key: 'group' | 'level' | 'grade' | 'subject' | 'teacher' | 'feeType' | 'status',
    value: string,
  ) => void;
  onClear: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const groups = usePaymentGroups();
  const levels = usePaymentLevels();
  const grades = usePaymentGrades(level || undefined);
  const subjects = usePaymentSubjects();
  const teachers = usePaymentTeachers(subject || undefined);

  const error =
    groups.error ??
    levels.error ??
    (level ? grades.error : null) ??
    subjects.error ??
    teachers.error;

  const feeTypeOptions = Object.values(PAYMENT_FEE_TYPE).map((val) => ({
    id: String(val),
    name: t(`paymentHistory.feeTypes.${val}`),
  }));

  const statusOptions = Object.values(PAYMENT_STATUS).map((val) => ({
    id: String(val),
    name: t(`paymentHistory.statuses.${val}`),
  }));

  return (
    <>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          id="payment-group-filter"
          label={t('paymentHistory.fields.groupName')}
          value={group}
          onChange={(event) => onChange('group', event.target.value)}
          options={(groups.data ?? []).map((item) => ({ id: item.id, name: item.name }))}
          placeholder={t(groups.isPending ? 'common.loading' : 'common.all')}
          disabled={groups.isPending || Boolean(groups.error)}
        />
        <Select
          id="payment-level-filter"
          label={t('paymentHistory.fields.level')}
          value={level}
          onChange={(event) => onChange('level', event.target.value)}
          options={(levels.data ?? []).map((item) => ({
            id: item.id,
            name: paymentLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t(levels.isPending ? 'common.loading' : 'common.all')}
          disabled={levels.isPending || Boolean(levels.error)}
        />
        <Select
          id="payment-grade-filter"
          label={t('paymentHistory.fields.grade')}
          value={grade}
          onChange={(event) => onChange('grade', event.target.value)}
          options={(grades.data ?? []).map((item) => ({
            id: item.id,
            name: paymentLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t('common.all')}
          disabled={!level || grades.isPending || Boolean(grades.error)}
        />
        <Select
          id="payment-subject-filter"
          label={t('paymentHistory.fields.subject')}
          value={subject}
          onChange={(event) => onChange('subject', event.target.value)}
          options={(subjects.data ?? []).map((item) => ({
            id: item.id,
            name: paymentLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t(subjects.isPending ? 'common.loading' : 'common.all')}
          disabled={subjects.isPending || Boolean(subjects.error)}
        />
        <Select
          id="payment-teacher-filter"
          label={t('paymentHistory.fields.teacherName')}
          value={teacher}
          onChange={(event) => onChange('teacher', event.target.value)}
          options={(teachers.data ?? []).map((item) => ({ id: item.id, name: item.name }))}
          placeholder={t(teachers.isPending ? 'common.loading' : 'common.all')}
          disabled={teachers.isPending || Boolean(teachers.error)}
        />
        {!onlyExempted && (
          <>
            <Select
              id="payment-feetype-filter"
              label={t('paymentHistory.fields.feeType')}
              value={feeType}
              onChange={(event) => onChange('feeType', event.target.value)}
              options={feeTypeOptions}
              placeholder={t('common.all')}
            />
            <Select
              id="payment-status-filter"
              label={t('paymentHistory.fields.status')}
              value={status}
              onChange={(event) => onChange('status', event.target.value)}
              options={statusOptions}
              placeholder={t('common.all')}
            />
          </>
        )}
      </div>
      {error && (
        <div className="mt-3">
          <ErrorState
            error={error}
            onRetry={() => {
              void groups.refetch();
              void levels.refetch();
              void subjects.refetch();
              void teachers.refetch();
              if (level) void grades.refetch();
            }}
          />
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <Button variant="ghost" onClick={onClear}>
          {t('common.clearFilters')}
        </Button>
      </div>
    </>
  );
}
