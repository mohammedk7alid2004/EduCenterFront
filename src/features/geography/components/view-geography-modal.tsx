import { useTranslation } from 'react-i18next';
import { ErrorState, LoadingState, Modal } from '@/shared/components';
import { useGeoItem } from '../queries';
import { localizedName, rowName } from '../utils';
import type { GeoEntityConfig } from '../config';
import type { GeoRow } from '../types';

export function ViewGeographyModal({
  config,
  item,
  onClose,
}: {
  config: GeoEntityConfig;
  item: GeoRow | null;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = useGeoItem(config, item?.id);
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const data = item ? query.data : undefined;

  const rows: { label: string; value: string }[] = [];
  if (data) {
    rows.push({ label: t(`${config.i18n}.fields.name`), value: rowName(data, language) });
    if (config.hasPhoneCode && 'phoneCode' in data) {
      rows.push({ label: t('geography.fields.phoneCode'), value: data.phoneCode ?? '' });
    }
    if (config.hasPostalCode && 'postalCode' in data) {
      rows.push({ label: t('geography.fields.postalCode'), value: data.postalCode ?? '' });
    }
    if ('cityName' in data) {
      rows.push({ label: t('geography.fields.cityName'), value: localizedName(data.cityName, language) });
    }
    if ('governmentName' in data) {
      rows.push({
        label: t('geography.fields.governorateName'),
        value: localizedName(data.governmentName, language),
      });
    }
    if ('country' in data) {
      rows.push({ label: t('geography.fields.countryName'), value: localizedName(data.country, language) });
    }
    if ('countryName' in data) {
      rows.push({ label: t('geography.fields.countryName'), value: localizedName(data.countryName, language) });
    }
    rows.push({
      label: t('geography.fields.status'),
      value: data.isActive ? t('common.active') : t('common.inactive'),
    });
  }

  return (
    <Modal title={t(`${config.i18n}.view.title`)} icon="building" size="form" onClose={onClose}>
      {item && query.isPending ? (
        <LoadingState />
      ) : item && query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label}>
              <span className="mb-1 block text-xs text-muted">{row.label}</span>
              <span className="block text-sm font-medium text-foreground">{row.value}</span>
            </div>
          ))}
          {data && 'image' in data && data.image && (
            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs text-muted">{t('geography.fields.image')}</span>
              <img
                src={data.image}
                alt={rowName(data, language)}
                className="size-24 rounded-xl border border-border object-cover"
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
