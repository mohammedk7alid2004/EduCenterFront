import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PERMISSIONS } from '@/app/config';
import { usePermission } from '@/shared/hooks';
import { ExcelMenu, ImportExcelModal, type ExcelMenuAction } from '@/shared/components';
import { downloadBlob } from '@/shared/utils';
import { OUR_TEAM_FILE_NAMES } from '../constants';
import { useImportOurTeams, useOurTeamTemplate, useOurTeamsExport } from '../commands';
import type { OurTeamFilters } from '../types';

export function OurTeamExcelMenu({
  filters,
  onImport,
}: {
  filters: OurTeamFilters;
  onImport: () => void;
}): JSX.Element | null {
  const { t } = useTranslation();
  const can = usePermission();
  const exporter = useOurTeamsExport();
  const template = useOurTeamTemplate();

  const actions: ExcelMenuAction[] = [];

  if (can(PERMISSIONS.ourTeam.template)) {
    actions.push({
      key: 'template',
      label: t('excel.template'),
      icon: 'pdfFile',
      pending: template.isPending,
      onSelect: () =>
        template.mutate(undefined, {
          onSuccess: (file) => downloadBlob(file, OUR_TEAM_FILE_NAMES.template),
          onError: (error) => toast.error(t(error.message, { defaultValue: error.message })),
        }),
    });
  }

  if (can(PERMISSIONS.ourTeam.import)) {
    actions.push({
      key: 'import',
      label: t('excel.import'),
      icon: 'upload',
      pending: false,
      onSelect: onImport,
    });
  }

  if (can(PERMISSIONS.ourTeam.export)) {
    actions.push({
      key: 'export',
      label: t('excel.export'),
      icon: 'download',
      pending: exporter.isPending,
      onSelect: () =>
        exporter.mutate(filters, {
          onSuccess: (file) => downloadBlob(file, OUR_TEAM_FILE_NAMES.export),
          onError: (error) => toast.error(t(error.message, { defaultValue: error.message })),
        }),
    });
  }

  return <ExcelMenu actions={actions} />;
}

export function ImportOurTeamModal({ onClose }: { onClose: () => void }): JSX.Element {
  const { t } = useTranslation();
  const mutation = useImportOurTeams();

  return (
    <ImportExcelModal
      inputId="our-team-import-file"
      hint={t('excel.invalidFile')}
      mutation={mutation}
      onClose={onClose}
    />
  );
}
