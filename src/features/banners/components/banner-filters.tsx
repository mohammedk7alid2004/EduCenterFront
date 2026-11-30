import { useTranslation } from 'react-i18next';
import { Button, Input, Select } from '@/shared/components';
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
        <Input
          id="banner-start-date-filter"
          type="date"
          label={t('banners.fields.startDate')}
          value={startDateFrom}
          endIcon="calendar"
          className="[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-y-0 [&::-webkit-calendar-picker-indicator]:end-3 [&::-webkit-calendar-picker-indicator]:w-8 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
          onChange={(event) => onChange('startDateFrom', event.target.value)}
        />
        <Input
          id="banner-end-date-filter"
          type="date"
          label={t('banners.fields.endDate')}
          value={endDateTo}
          endIcon="calendar"
          className="[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-y-0 [&::-webkit-calendar-picker-indicator]:end-3 [&::-webkit-calendar-picker-indicator]:w-8 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
          onChange={(event) => onChange('endDateTo', event.target.value)}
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
