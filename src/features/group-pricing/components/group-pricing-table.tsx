import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, RowActions, useConfirm, type Column } from '@/shared/components';
import { formatCurrencyEgp } from '@/features/payment-history/utils';
import { useDeleteGroupPricings } from '../commands';
import { formatDays, formatTimeRange } from '../utils';
import type { GroupPricingDto } from '../types';

export function GroupPricingTable({
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  rows: GroupPricingDto[];
  startIndex?: number;
  onView: (row: GroupPricingDto) => void;
  onEdit: (row: GroupPricingDto) => void;
}): JSX.Element {
  const { t } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteGroupPricings();
  const { confirm, dialog } = useConfirm();
  const currency = t('expenses.currency');
  const pending = !online || remove.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'expenses.delete.title' : 'expenses.delete.singleTitle'),
      description: t(
        multiple ? 'expenses.delete.description' : 'expenses.delete.singleDescription',
        { count: ids.length },
      ),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(multiple ? 'expenses.delete.title' : 'expenses.delete.singleTitle'),
      successDescription: t(
        multiple ? 'expenses.feedback.deletedMany' : 'expenses.feedback.deleted',
      ),
    });
  }

  const columns: Column<GroupPricingDto>[] = [
    {
      id: 'id',
      header: t('expenses.fields.id'),
      headerClassName: 'w-20',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>{row.code || `#${row.id.slice(0, 4).toUpperCase()}`}</bdi>
        </span>
      ),
    },
    {
      id: 'groupName',
      header: t('expenses.fields.group'),
      headerClassName: 'min-w-32',
      cell: (row) => <span className="font-medium">{row.groupName}</span>,
    },
    {
      id: 'days',
      header: t('expenses.fields.days'),
      cell: (row) =>
        formatDays(row.days, (day) => t(`appointments.days.${day}`)) || t('common.noValue'),
    },
    {
      id: 'time',
      header: t('expenses.fields.time'),
      cell: (row) => (
        <bdi>{formatTimeRange(row.startTime, row.endTime) || t('common.noValue')}</bdi>
      ),
    },
    {
      id: 'basicPrice',
      header: t('expenses.fields.basicPrice'),
      cell: (row) => (
        <bdi>
          <span className="inline-flex rounded-lg border border-muted px-2.5 py-0.5 text-sm">
            {formatCurrencyEgp(row.basicPrice, currency)}
          </span>
        </bdi>
      ),
    },
    {
      id: 'students',
      header: t('expenses.fields.students'),
      cell: (row) => (
        <bdi>
          {row.maxCapacity} {t('expenses.studentUnit')}
        </bdi>
      ),
    },
    {
      id: 'actions',
      header: t('common.actions'),
      headerClassName: 'w-20',
      cell: (row) => (
        <RowActions
          disabled={pending}
          canView={can(PERMISSIONS.groupPricing.read)}
          canEdit={can(PERMISSIONS.groupPricing.update)}
          canDelete={can(PERMISSIONS.groupPricing.delete)}
          onView={() => onView(row)}
          onEdit={() => onEdit(row)}
          onDelete={() => deleteSelection([row.id])}
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        compact
        columns={columns}
        rows={rows}
        startIndex={startIndex}
        pending={pending}
        onDeleteSelected={can(PERMISSIONS.groupPricing.delete) ? deleteSelection : undefined}
      />
      {dialog}
    </>
  );
}
