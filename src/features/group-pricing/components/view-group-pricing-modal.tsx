import { useTranslation } from 'react-i18next';
import { DetailField, ErrorState, LoadingState, Modal, StatusBadge } from '@/shared/components';
import { formatCurrencyEgp } from '@/features/payment-history/utils';
import { useGroupPricing } from '../queries';
import { formatDays, formatTimeRange } from '../utils';
import { PRICING_TYPE } from '../types';

export function ViewGroupPricingModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useGroupPricing(id);
  const row = query.data;
  const currency = t('expenses.currency');

  return (
    <Modal title={t('expenses.viewTitle')} icon="expenses" onClose={onClose}>
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('expenses.fields.id')}>
            <bdi>{row.code || `#${row.id.slice(0, 4).toUpperCase()}`}</bdi>
          </DetailField>
          <DetailField label={t('expenses.fields.group')}>
            {row.groupName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('expenses.fields.days')}>
            {formatDays(row.days, (day) => t(`appointments.days.${day}`)) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('expenses.fields.time')}>
            <bdi>{formatTimeRange(row.startTime, row.endTime) || t('common.noValue')}</bdi>
          </DetailField>
          <DetailField label={t('expenses.fields.basicPrice')}>
            <bdi>{formatCurrencyEgp(row.basicPrice, currency)}</bdi>
          </DetailField>
          <DetailField label={t('expenses.fields.pricingType')}>
            {t(
              row.pricingType === PRICING_TYPE.perGroup
                ? 'expenses.pricingTypes.perGroup'
                : 'expenses.pricingTypes.monthly',
            )}
          </DetailField>
          <DetailField label={t('expenses.fields.students')}>
            <bdi>
              {row.maxCapacity} {t('expenses.studentUnit')}
            </bdi>
          </DetailField>
          <DetailField label={t('common.status')}>
            <StatusBadge active={row.isActive} />
          </DetailField>
        </dl>
      ) : null}
    </Modal>
  );
}
