import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, RowActions, StatusSwitch, useConfirm, type Column } from '@/shared/components';
import { careerFieldLocalizedName } from '../utils';
import { useDeleteCareerFields, useToggleCareerFieldStatus } from '../commands';
import type { CareerFieldDto } from '../types';

export function CareerFieldsTable({
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  rows: CareerFieldDto[];
  startIndex?: number;
  onView: (row: CareerFieldDto) => void;
  onEdit: (row: CareerFieldDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteCareerFields();
  const toggleStatus = useToggleCareerFieldStatus();
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'careerFields.delete.title' : 'careerFields.delete.singleTitle'),
      description: t(
        multiple ? 'common.deleteSelection' : 'careerFields.delete.singleDescription',
        { count: ids.length },
      ),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'careerFields.delete.title' : 'careerFields.delete.singleTitle'),
      successDescription: t('careerFields.feedback.deleted'),
    });
  }

  const columns: Column<CareerFieldDto>[] = [
    {
      id: 'id',
      header: t('careerFields.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'name',
      header: t('careerFields.fields.name'),
      headerClassName: 'min-w-44',
      cell: (row) => (
        <button
          type="button"
          className="text-start font-medium hover:text-primary"
          onClick={() => onView(row)}
        >
          {careerFieldLocalizedName(row.name, i18n.language) || t('common.noValue')}
        </button>
      ),
    },
    {
      id: 'status',
      header: t('careerFields.fields.status'),
      cell: (row) => (
        <StatusSwitch
          active={row.isActive}
          disabled={pending || !can(PERMISSIONS.careerFields.toggleStatus)}
          readOnly={!can(PERMISSIONS.careerFields.toggleStatus)}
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
          canEdit={can(PERMISSIONS.careerFields.update)}
          canDelete={can(PERMISSIONS.careerFields.delete)}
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
        onDeleteSelected={can(PERMISSIONS.careerFields.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
