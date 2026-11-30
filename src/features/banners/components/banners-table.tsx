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
import { formatBannerDate, resolveBannerFileKind } from '../utils';
import { useDeleteBanners, useToggleBannerStatus } from '../commands';
import type { BannerDto } from '../types';

export function BannersTable({
  rows,
  startIndex,
  onView,
  onEdit,
  onPreviewFile,
}: {
  rows: BannerDto[];
  startIndex?: number;
  onView: (row: BannerDto) => void;
  onEdit: (row: BannerDto) => void;
  onPreviewFile: (row: BannerDto) => void;
}): JSX.Element {
  const { t } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteBanners();
  const toggleStatus = useToggleBannerStatus();
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'banners.delete.title' : 'banners.delete.singleTitle'),
      description: t(multiple ? 'banners.delete.description' : 'banners.delete.singleDescription', {
        count: ids.length,
      }),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'banners.delete.title' : 'banners.delete.singleTitle'),
      successDescription: t(multiple ? 'banners.feedback.deletedMany' : 'banners.feedback.deleted'),
    });
  }

  const columns: Column<BannerDto>[] = [
    {
      id: 'id',
      header: t('banners.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'redirectLink',
      header: t('banners.fields.redirectLink'),
      headerClassName: 'min-w-44',
      cell: (row) =>
        row.redirectLink ? (
          <a
            href={row.redirectLink}
            target="_blank"
            rel="noopener noreferrer"
            className="line-clamp-1 max-w-52 font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
            title={row.redirectLink}
          >
            {row.redirectLink}
          </a>
        ) : (
          <span className="text-muted">{t('common.noValue')}</span>
        ),
    },
    {
      id: 'file',
      header: t('banners.fields.file'),
      headerClassName: 'w-28',
      cell: (row) => {
        const kind = resolveBannerFileKind(row.fileType, row.contentType, row.fileName);
        return (
          <button
            type="button"
            onClick={() => onPreviewFile(row)}
            aria-label={t('banners.fileActions.preview')}
            className="relative block h-10 w-16 overflow-hidden rounded-lg border border-border bg-subtle transition hover:ring-2 hover:ring-primary/30"
          >
            {kind === 'video' ? (
              <>
                <video src={row.fileUrl} muted className="h-full w-full object-cover" />
                <span className="absolute inset-0 grid place-items-center bg-overlay/30 text-card">
                  <Icon name="videoPlay" className="size-5" />
                </span>
              </>
            ) : (
              <img src={row.fileUrl} alt={row.fileName} className="h-full w-full object-cover" />
            )}
          </button>
        );
      },
    },
    {
      id: 'startDate',
      header: t('banners.fields.startDate'),
      headerClassName: 'min-w-28',
      cell: (row) => <bdi>{formatBannerDate(row.startDate) || t('common.noValue')}</bdi>,
    },
    {
      id: 'endDate',
      header: t('banners.fields.endDate'),
      headerClassName: 'min-w-28',
      cell: (row) => <bdi>{formatBannerDate(row.endDate) || t('common.noValue')}</bdi>,
    },
    {
      id: 'status',
      header: t('banners.fields.status'),
      cell: (row) => (
        <StatusSwitch
          active={row.isActive}
          disabled={pending || !can(PERMISSIONS.banners.toggleStatus)}
          readOnly={!can(PERMISSIONS.banners.toggleStatus)}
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
          canView={can(PERMISSIONS.banners.detail)}
          canEdit={can(PERMISSIONS.banners.update) && can(PERMISSIONS.banners.detail)}
          canDelete={can(PERMISSIONS.banners.delete)}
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
        onDeleteSelected={can(PERMISSIONS.banners.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
