import { useTranslation } from 'react-i18next';
import { ErrorState, LoadingState, Modal } from '@/shared/components';
import { useCenter } from '../queries';
import { centerName } from '../utils';
import type { CenterDto } from '../types';

export function ViewCenterModal({
  center,
  onClose,
}: {
  center: CenterDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = useCenter(center?.id);
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const data = center ? query.data : undefined;

  return (
    <Modal title={t('centers.view.title')} icon="building" size="form" onClose={onClose}>
      {center && query.isPending ? (
        <LoadingState />
      ) : center && query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label={t('centers.fields.name')} value={data ? centerName(data, language) : ''} />
          <Field label={t('centers.fields.email')} value={data?.email ?? ''} />
          <Field
            label={t('centers.fields.status')}
            value={data?.isActive ? t('common.active') : t('common.inactive')}
          />
          {data?.image && (
            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs text-muted">{t('centers.fields.image')}</span>
              <img
                src={data.image}
                alt={centerName(data, language)}
                className="size-24 rounded-xl border border-border object-cover"
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function Field({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div>
      <span className="mb-1 block text-xs text-muted">{label}</span>
      <span className="block text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}
