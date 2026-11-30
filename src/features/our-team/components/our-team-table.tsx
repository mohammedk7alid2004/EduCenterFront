import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, RowActions, StatusSwitch, useConfirm, type Column } from '@/shared/components';
import { ourTeamLocalizedText } from '../utils';
import { useDeleteOurTeams, useToggleOurTeamStatus } from '../commands';
import type { OurTeamDto } from '../types';

export function OurTeamTable({
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  rows: OurTeamDto[];
  startIndex?: number;
  onView: (row: OurTeamDto) => void;
  onEdit: (row: OurTeamDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteOurTeams();
  const toggleStatus = useToggleOurTeamStatus();
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'ourTeam.delete.title' : 'ourTeam.delete.singleTitle'),
      description: t(multiple ? 'common.deleteSelection' : 'ourTeam.delete.singleDescription', {
        count: ids.length,
      }),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'ourTeam.delete.title' : 'ourTeam.delete.singleTitle'),
      successDescription: t('ourTeam.feedback.deleted'),
    });
  }

  const columns: Column<OurTeamDto>[] = [
    {
      id: 'id',
      header: t('ourTeam.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'image',
      header: t('ourTeam.fields.image'),
      headerClassName: 'w-20',
      cell: (row) =>
        row.image ? (
          <img
            src={row.image}
            alt={ourTeamLocalizedText(row.title, i18n.language)}
            className="size-10 rounded-xl border border-border object-cover"
          />
        ) : (
          <span className="text-muted">{t('common.noValue')}</span>
        ),
    },
    {
      id: 'title',
      header: t('ourTeam.fields.title'),
      headerClassName: 'min-w-36',
      cell: (row) => (
        <button
          type="button"
          className="text-start font-medium hover:text-primary"
          onClick={() => onView(row)}
        >
          {ourTeamLocalizedText(row.title, i18n.language) || t('common.noValue')}
        </button>
      ),
    },
    {
      id: 'careerField',
      header: t('ourTeam.fields.careerField'),
      headerClassName: 'min-w-32',
      cell: (row) => ourTeamLocalizedText(row.careerField, i18n.language) || t('common.noValue'),
    },
    {
      id: 'description',
      header: t('ourTeam.fields.description'),
      headerClassName: 'min-w-44 max-w-64',
      cell: (row) => (
        <span className="line-clamp-1 max-w-60 text-muted">
          {ourTeamLocalizedText(row.description, i18n.language) || t('common.noValue')}
        </span>
      ),
    },
    {
      id: 'status',
      header: t('ourTeam.fields.status'),
      cell: (row) => (
        <StatusSwitch
          active={row.isActive}
          disabled={pending || !can(PERMISSIONS.ourTeam.toggleStatus)}
          readOnly={!can(PERMISSIONS.ourTeam.toggleStatus)}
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
          canView
          canEdit={can(PERMISSIONS.ourTeam.update)}
          canDelete={can(PERMISSIONS.ourTeam.delete)}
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
        onDeleteSelected={can(PERMISSIONS.ourTeam.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
