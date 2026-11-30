import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import {
  DataTable,
  Icon,
  RowActions,
  StatusSwitch,
  useConfirm,
  type Column,
} from '@/shared/components';
import { materialLocalizedName, resolveMaterialFileKind } from '../utils';
import { useDeleteMaterials, useToggleMaterialStatus } from '../commands';
import type { MaterialDto } from '../types';

export function MaterialsTable({
  rows,
  startIndex,
  onView,
  onEdit,
  onPreviewFile,
}: {
  rows: MaterialDto[];
  startIndex?: number;
  onView: (row: MaterialDto) => void;
  onEdit: (row: MaterialDto) => void;
  onPreviewFile: (row: MaterialDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteMaterials();
  const toggleStatus = useToggleMaterialStatus();
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'materials.delete.title' : 'materials.delete.singleTitle'),
      description: t(
        multiple ? 'materials.delete.description' : 'materials.delete.singleDescription',
        { count: ids.length },
      ),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'materials.delete.title' : 'materials.delete.singleTitle'),
      successDescription: t(
        multiple ? 'materials.feedback.deletedMany' : 'materials.feedback.deleted',
      ),
    });
  }

  function renderFileAction(row: MaterialDto): JSX.Element {
    const kind = resolveMaterialFileKind(row.fileType, row.contentType, row.fileName);
    const label =
      kind === 'pdf'
        ? t('materials.fileActions.openPdf')
        : kind === 'video'
          ? t('materials.fileActions.playVideo')
          : t('materials.fileActions.viewImage');
    const iconName = kind === 'pdf' ? 'pdfFile' : kind === 'video' ? 'videoPlay' : 'imageFile';
    const iconColor = kind === 'pdf' ? 'text-danger' : 'text-primary';

    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        disabled={!row.fileUrl}
        onClick={() => onPreviewFile(row)}
        className="grid size-[38px] place-items-center rounded-lg bg-muted/10 transition hover:bg-muted/20 disabled:opacity-50"
      >
        <Icon name={iconName} className={`size-5 ${iconColor}`} />
      </button>
    );
  }

  const columns: Column<MaterialDto>[] = [
    {
      id: 'id',
      header: t('materials.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'name',
      header: t('materials.fields.name'),
      headerClassName: 'min-w-40',
      cell: (row) =>
        can(PERMISSIONS.materials.detail) ? (
          <button
            type="button"
            className="text-start font-medium hover:text-primary"
            onClick={() => onView(row)}
          >
            {row.name}
          </button>
        ) : (
          <span className="font-medium">{row.name}</span>
        ),
    },
    {
      id: 'groupName',
      header: t('materials.fields.groupName'),
      headerClassName: 'min-w-36',
      cell: (row) => row.groupName || t('common.noValue'),
    },
    {
      id: 'level',
      header: t('materials.fields.level'),
      headerClassName: 'min-w-32',
      cell: (row) => materialLocalizedName(row.levelName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'grade',
      header: t('materials.fields.grade'),
      headerClassName: 'min-w-28',
      cell: (row) => materialLocalizedName(row.gradeName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'subject',
      header: t('materials.fields.subject'),
      headerClassName: 'min-w-32',
      cell: (row) => materialLocalizedName(row.subjectName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'teacher',
      header: t('materials.fields.teacher'),
      headerClassName: 'min-w-36',
      cell: (row) => row.teacherName || t('common.noValue'),
    },
    {
      id: 'status',
      header: t('materials.fields.status'),
      cell: (row) => (
        <StatusSwitch
          active={row.isActive}
          disabled={pending || !can(PERMISSIONS.materials.toggleStatus)}
          readOnly={!can(PERMISSIONS.materials.toggleStatus)}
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
          canView={can(PERMISSIONS.materials.detail)}
          canEdit={can(PERMISSIONS.materials.update) && can(PERMISSIONS.materials.detail)}
          canDelete={can(PERMISSIONS.materials.delete)}
          middleAction={renderFileAction(row)}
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
        onDeleteSelected={can(PERMISSIONS.materials.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
