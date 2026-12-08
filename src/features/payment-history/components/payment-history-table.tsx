import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useOnline, usePermission } from '@/shared/hooks';
import { DataTable, Icon, RowActions, useConfirm, type Column } from '@/shared/components';
import {
  formatCurrencyEgp,
  formatTimeRange,
  getPaidPillClasses,
  getPaymentStatusClasses,
  paymentLocalizedName,
} from '../utils';
import { useDeletePaymentHistories } from '../commands';
import type { PaymentHistoryDto } from '../types';

export function PaymentHistoryTable({
  rows,
  startIndex,
  onlyExempted,
  onView,
  onPayFees,
  onChangeStatus,
}: {
  rows: PaymentHistoryDto[];
  startIndex?: number;
  onlyExempted: boolean;
  onView: (row: PaymentHistoryDto) => void;
  onPayFees: (row: PaymentHistoryDto) => void;
  onChangeStatus: (row: PaymentHistoryDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeletePaymentHistories();
  const { confirm, dialog } = useConfirm();
  const currency = t('paymentHistory.currency');
  const pending = !online || remove.isPending;

  function deleteSelection(ids: string[]) {
    const multiple = ids.length > 1;
    confirm({
      title: t(multiple ? 'paymentHistory.delete.title' : 'paymentHistory.delete.singleTitle'),
      description: t(
        multiple ? 'paymentHistory.delete.description' : 'paymentHistory.delete.singleDescription',
        { count: ids.length },
      ),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t(
        multiple ? 'paymentHistory.delete.title' : 'paymentHistory.delete.singleTitle',
      ),
      successDescription: t(
        multiple ? 'paymentHistory.feedback.deletedMany' : 'paymentHistory.feedback.deleted',
      ),
    });
  }

  const columns: Column<PaymentHistoryDto>[] = [
    {
      id: 'id',
      header: t('paymentHistory.fields.id'),
      headerClassName: 'w-24',
      cell: (row) => (
        <span className="font-medium text-muted">
          <bdi>{row.code || `#${row.id.slice(0, 4).toUpperCase()}`}</bdi>
        </span>
      ),
    },
    {
      id: 'studentName',
      header: t('paymentHistory.fields.studentName'),
      headerClassName: 'min-w-40',
      cell: (row) =>
        can(PERMISSIONS.paymentHistory.detail) ? (
          <button
            type="button"
            className="text-start font-medium hover:text-primary"
            onClick={() => onView(row)}
          >
            {row.studentName}
          </button>
        ) : (
          row.studentName
        ),
    },
    {
      id: 'basicPrice',
      header: t('paymentHistory.fields.basicPrice'),
      cell: (row) => <bdi>{formatCurrencyEgp(row.basicPrice, currency)}</bdi>,
    },
    {
      id: 'paid',
      header: t('paymentHistory.fields.paid'),
      cell: (row) => (
        <span
          className={`inline-flex min-w-[74px] justify-center rounded-lg border px-2.5 py-0.5 text-xs font-medium ${getPaidPillClasses(row.status, row.paidAmount, row.basicPrice)}`}
        >
          <bdi>{formatCurrencyEgp(row.paidAmount, currency)}</bdi>
        </span>
      ),
    },
    {
      id: 'teacherName',
      header: t('paymentHistory.fields.teacherName'),
      headerClassName: 'min-w-36',
      cell: (row) => row.teacherName || t('common.noValue'),
    },
    {
      id: 'groupName',
      header: t('paymentHistory.fields.groupName'),
      headerClassName: 'min-w-32',
      cell: (row) => row.groupName || t('common.noValue'),
    },
    {
      id: 'time',
      header: t('paymentHistory.fields.time'),
      cell: (row) => (
        <bdi>{formatTimeRange(row.startTime, row.endTime) || t('common.noValue')}</bdi>
      ),
    },
    {
      id: 'grade',
      header: t('paymentHistory.fields.grade'),
      cell: (row) => paymentLocalizedName(row.gradeName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'level',
      header: t('paymentHistory.fields.level'),
      cell: (row) => paymentLocalizedName(row.levelName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'subject',
      header: t('paymentHistory.fields.subject'),
      cell: (row) => paymentLocalizedName(row.subjectName, i18n.language) || t('common.noValue'),
    },
    {
      id: 'feeType',
      header: t('paymentHistory.fields.feeType'),
      cell: (row) => t(`paymentHistory.feeTypes.${row.feeType}`),
    },
    ...(!onlyExempted
      ? [
          {
            id: 'status',
            header: t('paymentHistory.fields.status'),
            cell: (row: PaymentHistoryDto) => (
              <span
                className={`inline-flex rounded-lg border px-3 py-0.5 text-xs font-medium ${getPaymentStatusClasses(row.status)}`}
              >
                {t(`paymentHistory.statuses.${row.status}`)}
              </span>
            ),
          },
        ]
      : []),
    {
      id: 'actions',
      header: t('common.actions'),
      headerClassName: 'w-44',
      cell: (row) => (
        <RowActions
          disabled={pending}
          canView={can(PERMISSIONS.paymentHistory.detail)}
          canEdit={can(PERMISSIONS.paymentHistory.changeStatus)}
          canDelete={can(PERMISSIONS.paymentHistory.delete)}
          onView={() => onView(row)}
          onEdit={() => onChangeStatus(row)}
          onDelete={() => deleteSelection([row.id])}
          middleAction={
            !onlyExempted && can(PERMISSIONS.paymentHistory.payFees) ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => onPayFees(row)}
                aria-label={t('paymentHistory.payFees')}
                title={t('paymentHistory.payFees')}
                className="grid size-[38px] place-items-center rounded-lg bg-primary/10 text-primary transition hover:bg-primary/20 disabled:opacity-50"
              >
                <Icon name="payFees" className="size-4" />
              </button>
            ) : undefined
          }
        />
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        startIndex={startIndex}
        pending={pending}
        onDeleteSelected={can(PERMISSIONS.paymentHistory.delete) ? deleteSelection : undefined}
      />
      {dialog}
    </>
  );
}
