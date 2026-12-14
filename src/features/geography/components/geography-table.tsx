import { useTranslation } from 'react-i18next';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, RowActions, StatusSwitch, useConfirm, type Column } from '@/shared/components';
import { localizedName, rowName } from '../utils';
import { useDeleteGeoItems, useToggleGeoStatus } from '../commands';
import type { GeoEntityConfig } from '../config';
import type { GeoRow } from '../types';

function countryOf(row: GeoRow, language: string): string {
  if ('country' in row) return localizedName(row.country, language);
  if ('countryName' in row) return localizedName(row.countryName, language);
  return '';
}

function governmentOf(row: GeoRow, language: string): string {
  if ('governmentName' in row) return localizedName(row.governmentName, language);
  return '';
}

function cityOf(row: GeoRow, language: string): string {
  if ('cityName' in row) return localizedName(row.cityName, language);
  return '';
}

export function GeographyTable({
  config,
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  config: GeoEntityConfig;
  rows: GeoRow[];
  startIndex?: number;
  onView: (row: GeoRow) => void;
  onEdit: (row: GeoRow) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteGeoItems(config);
  const toggleStatus = useToggleGeoStatus(config);
  const { confirm, dialog } = useConfirm();
  const pending = !online || remove.isPending || toggleStatus.isPending;
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const key = config.i18n;
  const allow = (permission: string) => !permission || can(permission);

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? `${key}.delete.title` : `${key}.delete.singleTitle`),
      description: t(multiple ? `${key}.delete.description` : `${key}.delete.singleDescription`, {
        count: ids.length,
      }),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? `${key}.delete.title` : `${key}.delete.singleTitle`),
      successDescription: t(multiple ? `${key}.feedback.deletedMany` : `${key}.feedback.deleted`),
    });
  }

  const columns: Column<GeoRow>[] = [
    {
      id: 'id',
      header: t('geography.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>#{row.id.slice(0, 4).toUpperCase()}</bdi>
        </span>
      ),
    },
    {
      id: 'name',
      header: t(`${key}.fields.name`),
      headerClassName: 'min-w-40',
      cell: (row) => <span className="font-medium text-foreground">{rowName(row, language)}</span>,
    },
  ];

  if (config.key === 'countries') {
    columns.push({
      id: 'phoneCode',
      header: t('geography.fields.phoneCode'),
      headerClassName: 'w-32',
      cell: (row) => <bdi>{'phoneCode' in row ? row.phoneCode : ''}</bdi>,
    });
    columns.push({
      id: 'image',
      header: t('geography.fields.image'),
      headerClassName: 'w-24',
      cell: (row) =>
        'image' in row && row.image ? (
          <img
            src={row.image}
            alt={rowName(row, language)}
            className="size-10 rounded-lg border border-border object-cover"
          />
        ) : (
          <span className="text-muted">{t('common.noValue')}</span>
        ),
    });
  }

  if (config.key === 'villages') {
    columns.push({
      id: 'city',
      header: t('geography.fields.cityName'),
      headerClassName: 'min-w-32',
      cell: (row) => <span>{cityOf(row, language)}</span>,
    });
  }

  if (config.key === 'cities' || config.key === 'villages') {
    columns.push({
      id: 'government',
      header: t('geography.fields.governorateName'),
      headerClassName: 'min-w-32',
      cell: (row) => <span>{governmentOf(row, language)}</span>,
    });
  }

  if (config.key !== 'countries') {
    columns.push({
      id: 'country',
      header: t('geography.fields.countryName'),
      headerClassName: 'min-w-32',
      cell: (row) => <span>{countryOf(row, language)}</span>,
    });
  }

  columns.push({
    id: 'status',
    header: t('geography.fields.status'),
    cell: (row) => (
      <StatusSwitch
        active={row.isActive}
        disabled={pending || !allow(config.permissions.toggleStatus)}
        readOnly={!allow(config.permissions.toggleStatus)}
        onChange={() => toggleStatus.mutate(row.id)}
      />
    ),
  });

  columns.push({
    id: 'actions',
    header: t('common.actions'),
    cell: (row) => (
      <RowActions
        onView={() => onView(row)}
        onEdit={() => onEdit(row)}
        onDelete={() => deleteSelection([row.id])}
        disabled={pending}
        canView={allow(config.permissions.detail)}
        canEdit={allow(config.permissions.update)}
        canDelete={allow(config.permissions.delete)}
      />
    ),
  });

  return (
    <>
      {dialog}
      <DataTable
        columns={columns}
        rows={rows}
        startIndex={startIndex}
        pending={pending}
        onDeleteSelected={allow(config.permissions.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
