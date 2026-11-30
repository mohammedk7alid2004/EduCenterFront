import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PERMISSIONS } from '@/app/config';
import { usePermission } from '@/shared/hooks';
import { ExcelMenu, ImportExcelModal, type ExcelMenuAction } from '@/shared/components';
import { downloadBlob } from '@/shared/utils';
import { CAREER_FIELD_FILE_NAMES } from '../constants';
import { useCareerFieldTemplate, useCareerFieldsExport, useImportCareerFields } from '../commands';
import type { CareerFieldFilters } from '../types';

export function CareerFieldExcelMenu({
  filters,
  onImport,
}: {
  filters: CareerFieldFilters;
  onImport: () => void;
}): JSX.Element | null {
  const { t } = useTranslation();
  const can = usePermission();
  const exporter = useCareerFieldsExport();
  const template = useCareerFieldTemplate();

  const actions: ExcelMenuAction[] = [];

  if (can(PERMISSIONS.careerFields.template)) {
    actions.push({
      key: 'template',
      label: t('excel.template'),
      icon: 'pdfFile',
      pending: template.isPending,
      onSelect: () =>
        template.mutate(undefined, {
          onSuccess: (file) => downloadBlob(file, CAREER_FIELD_FILE_NAMES.template),
          onError: (error) => toast.error(t(error.message, { defaultValue: error.message })),
        }),
    });
  }

  if (can(PERMISSIONS.careerFields.import)) {
    actions.push({
      key: 'import',
      label: t('excel.import'),
      icon: 'upload',
      pending: false,
      onSelect: onImport,
    });
  }

  if (can(PERMISSIONS.careerFields.export)) {
    actions.push({
      key: 'export',
      label: t('excel.export'),
      icon: 'download',
      pending: exporter.isPending,
      onSelect: () =>
        exporter.mutate(filters, {
          onSuccess: (file) => downloadBlob(file, CAREER_FIELD_FILE_NAMES.export),
          onError: (error) => toast.error(t(error.message, { defaultValue: error.message })),
        }),
    });
  }

  return <ExcelMenu actions={actions} />;
}

export function ImportCareerFieldModal({ onClose }: { onClose: () => void }): JSX.Element {
  const { t } = useTranslation();
  const mutation = useImportCareerFields();

  return (
    <ImportExcelModal
      inputId="career-field-import-file"
      hint={t('excel.invalidFile')}
      mutation={mutation}
      onClose={onClose}
    />
  );
}
