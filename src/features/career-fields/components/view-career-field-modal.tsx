import { useTranslation } from 'react-i18next';
import { DetailField, ErrorState, LoadingState, Modal, StatusBadge } from '@/shared/components';
import { useCareerField } from '../queries';
import { careerFieldLocalizedName } from '../utils';

export function ViewCareerFieldModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = useCareerField(id);
  const row = query.data;

  return (
    <Modal title={t('careerFields.viewTitle')} icon="careerFields" onClose={onClose}>
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('careerFields.fields.name')}>
            {careerFieldLocalizedName(row.name, i18n.language) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('careerFields.fields.status')}>
            <StatusBadge active={row.isActive} />
          </DetailField>
        </dl>
      ) : null}
    </Modal>
  );
}
