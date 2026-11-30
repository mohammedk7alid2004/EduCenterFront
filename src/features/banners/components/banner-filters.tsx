import { useTranslation } from 'react-i18next';
import { Button, DatePicker, Select } from '@/shared/components';
import { BANNER_FILE_TYPE } from '../constants';

export function BannerFilters({
  startDateFrom,
  endDateTo,
  fileType,
  onChange,
  onClear,
}: {
  startDateFrom: string;
  endDateTo: string;
  fileType: string;
  onChange: (key: 'startDateFrom' | 'endDateTo' | 'fileType', value: string) => void;
  onClear: () => void;
}): JSX.Element {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
        <DatePicker
          id="banner-start-date-filter"
          label={t('banners.fields.startDate')}
          value={startDateFrom}
          clearable
          onChange={(value) => onChange('startDateFrom', value)}
        />
        <DatePicker
          id="banner-end-date-filter"
          label={t('banners.fields.endDate')}
          value={endDateTo}
          clearable
          minDate={startDateFrom || undefined}
          onChange={(value) => onChange('endDateTo', value)}
        />
        <Select
          id="banner-filetype-filter"
          label={t('banners.fields.fileType')}
          value={fileType}
          onChange={(event) => onChange('fileType', event.target.value)}
          options={Object.entries(BANNER_FILE_TYPE).map(([key, value]) => ({
            id: String(value),
            name: t(`banners.fileTypes.${key}`),
          }))}
          placeholder={t('common.all')}
        />
      </div>
      <Button variant="ghost" className="mt-3" onClick={onClear}>
        {t('common.clearFilters')}
      </Button>
    </>
  );
}
