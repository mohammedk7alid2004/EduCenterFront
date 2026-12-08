import { useTranslation } from 'react-i18next';
import { DetailField, ErrorState, LoadingState, Modal } from '@/shared/components';
import { usePaymentHistory } from '../queries';
import {
  formatCurrencyEgp,
  formatTimeRange,
  getPaidPillClasses,
  getPaymentStatusClasses,
  paymentLocalizedName,
} from '../utils';
import { PAYMENT_FEE_TYPE } from '../constants';

export function ViewPaymentHistoryModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = usePaymentHistory(id);
  const row = query.data;
  const currency = t('paymentHistory.currency');
  const isExemptView = row?.feeType === PAYMENT_FEE_TYPE.fullyExempt;

  return (
    <Modal
      title={t(isExemptView ? 'paymentHistory.viewExemptTitle' : 'paymentHistory.viewTitle')}
      icon="paymentHistory"
      onClose={onClose}
    >
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('paymentHistory.fields.studentName')}>
            {row.studentName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.teacherName')}>
            {row.teacherName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.basicPrice')}>
            <bdi>{formatCurrencyEgp(row.basicPrice, currency)}</bdi>
          </DetailField>
          <DetailField label={t('paymentHistory.fields.paid')}>
            <span
              className={`inline-flex rounded-lg border px-2.5 py-0.5 text-xs font-medium ${getPaidPillClasses(row.status, row.paidAmount, row.basicPrice)}`}
            >
              <bdi>{formatCurrencyEgp(row.paidAmount, currency)}</bdi>
            </span>
          </DetailField>
          <DetailField label={t('paymentHistory.fields.groupName')}>
            {row.groupName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.time')}>
            <bdi>{formatTimeRange(row.startTime, row.endTime) || t('common.noValue')}</bdi>
          </DetailField>
          <DetailField label={t('paymentHistory.fields.grade')}>
            {paymentLocalizedName(row.gradeName, i18n.language) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.level')}>
            {paymentLocalizedName(row.levelName, i18n.language) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.subject')}>
            {paymentLocalizedName(row.subjectName, i18n.language) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('paymentHistory.fields.feeType')}>
            {t(`paymentHistory.feeTypes.${row.feeType}`)}
          </DetailField>
          {!isExemptView && (
            <DetailField label={t('paymentHistory.fields.status')}>
              <span
                className={`inline-flex rounded-lg border px-3 py-0.5 text-xs font-medium ${getPaymentStatusClasses(row.status)}`}
              >
                {t(`paymentHistory.statuses.${row.status}`)}
              </span>
            </DetailField>
          )}
        </dl>
      ) : null}
    </Modal>
  );
}
