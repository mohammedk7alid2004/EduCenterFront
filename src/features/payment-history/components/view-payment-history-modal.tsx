import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { usePermission } from '@/shared/hooks';
import { Button, DetailField, ErrorState, Icon, LoadingState, Modal } from '@/shared/components';
import { usePaymentHistory } from '../queries';
import {
  formatCurrencyEgp,
  formatTimeRange,
  getPaidPillClasses,
  getPaymentStatusClasses,
  paymentLocalizedName,
} from '../utils';
import { PAYMENT_FEE_TYPE } from '../constants';
import type { PaymentHistoryDto } from '../types';

export function ViewPaymentHistoryModal({
  id,
  onClose,
  onPayFees,
  onChangeStatus,
}: {
  id: string;
  onClose: () => void;
  onPayFees?: (record: PaymentHistoryDto) => void;
  onChangeStatus?: (record: PaymentHistoryDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const query = usePaymentHistory(id);
  const row = query.data;
  const currency = t('paymentHistory.currency');
  const isExemptView = row?.feeType === PAYMENT_FEE_TYPE.exempt;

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
          <DetailField label={t('paymentHistory.fields.status')}>
            <span
              className={`inline-flex rounded-lg border px-3 py-0.5 text-xs font-medium ${getPaymentStatusClasses(row.status)}`}
            >
              {t(`paymentHistory.statuses.${row.status}`)}
            </span>
          </DetailField>
          {isExemptView && (
            <DetailField label={t('paymentHistory.fields.exemptionAmount')}>
              <bdi>
                {formatCurrencyEgp(
                  row.exemptionAmount ?? Math.max(0, row.basicPrice - row.paidAmount),
                  currency,
                )}
              </bdi>
            </DetailField>
          )}
          {isExemptView && (
            <DetailField label={t('paymentHistory.fields.exemptionBearer')}>
              {row.exemptionBearer
                ? t(`paymentHistory.exemptionBearers.${row.exemptionBearer}`)
                : t('common.noValue')}
            </DetailField>
          )}
          {(onPayFees || onChangeStatus) && (
            <div className="col-span-full flex flex-wrap justify-end gap-3 border-t border-border pt-4">
              {onChangeStatus && can(PERMISSIONS.paymentHistory.changeStatus) && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onChangeStatus(row)}
                  className="border border-primary/40 text-primary hover:bg-primary/5"
                >
                  <Icon name="paymentHistory" className="size-4" />
                  {t('paymentHistory.changeStatus')}
                </Button>
              )}
              {onPayFees && can(PERMISSIONS.paymentHistory.payFees) && (
                <Button type="button" onClick={() => onPayFees(row)}>
                  <Icon name="payFees" className="size-4" />
                  {t('paymentHistory.payFees')}
                </Button>
              )}
            </div>
          )}
        </dl>
      ) : null}
    </Modal>
  );
}
