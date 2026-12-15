import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, RowActions, StatusSwitch, useConfirm, type Column } from '@/shared/components';
import { centerName } from '../utils';
import { useDeleteCenters, useToggleCenterStatus } from '../commands';
import type { CenterDto } from '../types';

export function CentersTable({
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  rows: CenterDto[];
  startIndex?: number;
  onView: (row: CenterDto) => void;
  onEdit: (row: CenterDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteCenters();
  const toggleStatus = useToggleCenterStatus();
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;
  const language = i18n.language === 'ar' ? 'ar' : 'en';

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'centers.delete.title' : 'centers.delete.singleTitle'),
      description: t(multiple ? 'centers.delete.description' : 'centers.delete.singleDescription', {
        count: ids.length,
      }),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'centers.delete.title' : 'centers.delete.singleTitle'),
      successDescription: t(multiple ? 'centers.feedback.deletedMany' : 'centers.feedback.deleted'),
    });
  }

  const columns: Column<CenterDto>[] = [
    {
      id: 'id',
      header: t('centers.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'name',
      header: t('centers.fields.name'),
      headerClassName: 'min-w-40',
      cell: (row) => <span className="font-medium text-foreground">{centerName(row, language)}</span>,
    },
    {
      id: 'email',
      header: t('centers.fields.email'),
      headerClassName: 'min-w-48',
      cell: (row) => <bdi>{row.email}</bdi>,
    },
    {
      id: 'image',
      header: t('centers.fields.image'),
      headerClassName: 'w-24',
      cell: (row) =>
        row.image ? (
          <img
            src={row.image}
            alt={centerName(row, language)}
            className="size-10 rounded-lg border border-border object-cover"
          />
        ) : (
          <span className="text-muted">{t('common.noValue')}</span>
        ),
    },
    {
      id: 'status',
      header: t('centers.fields.status'),
      cell: (row) => (
        <StatusSwitch
          active={row.isActive}
          disabled={pending || !can(PERMISSIONS.centers.toggleStatus)}
          readOnly={!can(PERMISSIONS.centers.toggleStatus)}
          onChange={() => toggleStatus.mutate(row.id)}
        />
      ),
    },
    {
      id: 'actions',
      header: t('common.actions'),
      cell: (row) => (
        <RowActions
          onView={() => onView(row)}
          onEdit={() => onEdit(row)}
          onDelete={() => deleteSelection([row.id])}
          disabled={pending}
          canView={can(PERMISSIONS.centers.detail)}
          canEdit={can(PERMISSIONS.centers.update) && can(PERMISSIONS.centers.detail)}
          canDelete={can(PERMISSIONS.centers.delete)}
        />
      ),
    },
  ];

  return (
    <>
      {dialog}
      <DataTable
        columns={columns}
        rows={rows}
        startIndex={startIndex}
        pending={pending}
        onDeleteSelected={can(PERMISSIONS.centers.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
