import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PERMISSIONS } from '@/app/config';
import { usePermission } from '@/shared/hooks';
import { useOnline } from '@/shared/hooks';
import {
  DataTable,
  RowActions,
  useAuditColumns,
  useConfirm,
  type Column,
} from '@/shared/components';
import { useDeleteAppointments, useSetAppointmentStatus } from '../commands';
import { APPOINTMENT_STATUS, APPOINTMENT_ITERATION, APPOINTMENT_TYPE } from '../constants';
import { localizedName, formatAppointmentTime, appointmentSlotRanges } from '../utils';
import type { AppointmentDto } from '../types';
export function AppointmentsTable({
  rows,
  startIndex,
  onView,
  onEdit,
}: {
  rows: AppointmentDto[];
  startIndex?: number;
  onView: (row: AppointmentDto) => void;
  onEdit: (row: AppointmentDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const can = usePermission();
  const online = useOnline();
  const remove = useDeleteAppointments();
  const status = useSetAppointmentStatus();
  const { confirm, dialog } = useConfirm();
  const audits = useAuditColumns<AppointmentDto>();
  const pending = !online || remove.isPending || status.isPending;
  const deleteSelection = (ids: string[]) =>
    confirm({
      title: t('appointments.deleteTitle'),
      description: t('common.deleteSelection', { count: ids.length }),
      onConfirm: () => remove.mutateAsync(ids),
      successTitle: t('appointments.deleteTitle'),
      successDescription: t('appointments.deleted'),
    });
  const columns: Column<AppointmentDto>[] = [
    {
      id: 'index',
      header: t('common.index'),
      headerClassName: 'w-16',
      cell: (_row, index) => <span className="font-medium text-muted">{index + 1}</span>,
    },
    {
      id: 'groupName',
      header: t('appointments.fields.groupName'),
      headerClassName: 'min-w-44',
      cell: (row) =>
        can(PERMISSIONS.appointments.detail) ? (
          <button className="text-start hover:text-primary" onClick={() => onView(row)}>
            {row.groupName}
          </button>
        ) : (
          row.groupName
        ),
    },
    {
      id: 'type',
      header: t('appointments.fields.type'),
      headerClassName: 'min-w-32',
      cell: (row) => (
        <span
          className={`inline-flex rounded-lg border px-3 py-0.5 text-xs ${
            row.type === APPOINTMENT_TYPE.special
              ? 'border-info bg-info/10 text-info'
              : 'border-muted/60 bg-subtle text-tableHeading'
          }`}
        >
          {t(
            `appointments.types.${Object.entries(APPOINTMENT_TYPE).find(([, value]) => value === row.type)?.[0] ?? 'regular'}`,
          )}
        </span>
      ),
    },
    {
      id: 'subject',
      header: t('appointments.fields.subject'),
      headerClassName: 'min-w-40',
      cell: (row) => localizedName(row.subject, i18n.language),
    },
    {
      id: 'teacher',
      header: t('appointments.fields.teacher'),
      headerClassName: 'min-w-48',
      cell: (row) => row.teacher,
    },
    {
      id: 'maxCapacity',
      header: t('appointments.fields.maxCapacity'),
      cell: (row) => row.maxCapacity,
    },
    {
      id: 'classroom',
      header: t('appointments.fields.classroom'),
      headerClassName: 'min-w-36',
      cell: (row) => localizedName(row.classroom, i18n.language),
    },
    {
      id: 'time',
      header: t('appointments.time'),
      headerClassName: 'min-w-48',
      cell: (row) => (
        <bdi>
          {formatAppointmentTime(row.startTime, i18n.language)} –{' '}
          {formatAppointmentTime(row.endTime, i18n.language)}
        </bdi>
      ),
    },
    {
      id: 'appointments',
      header: t('appointments.fields.appointments'),
      headerClassName: 'min-w-48',
      cell: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {appointmentSlotRanges(row, i18n.language).map((range) => (
            <bdi
              key={range}
              className="inline-flex rounded-lg border border-muted/60 bg-subtle px-2 py-0.5 text-xs text-tableHeading"
            >
              {range}
            </bdi>
          ))}
        </div>
      ),
    },
    {
      id: 'days',
      header: t('appointments.fields.days'),
      headerClassName: 'min-w-48',
      cell: (row) =>
        row.days.map((day) => t(`appointments.days.${day}`)).join(t('appointments.separator')),
    },
    {
      id: 'iteration',
      header: t('appointments.fields.iteration'),
      cell: (row) =>
        t(
          `appointments.iterations.${Object.entries(APPOINTMENT_ITERATION).find(([, value]) => value === row.iteration)?.[0]}`,
        ),
    },
    ...audits,
    {
      id: 'status',
      header: t('common.status'),
      headerClassName: 'min-w-40',
      cell: (row) => (
        <select
          aria-label={t('appointments.changeStatus', { name: row.groupName })}
          value={row.status}
          disabled={pending || !can(PERMISSIONS.appointments.toggleStatus)}
          onChange={(event) =>
            status.mutate(
              { id: row.id, status: Number(event.target.value) },
              {
                onError: (error) => toast.error(t(error.message, { defaultValue: error.message })),
              },
            )
          }
          className={`rounded-full border px-3 py-1.5 text-xs disabled:opacity-70 ${row.status === APPOINTMENT_STATUS.active ? 'border-success/30 bg-success/10 text-success' : 'border-border bg-table text-tableHeading'}`}
        >
          {Object.entries(APPOINTMENT_STATUS).map(([key, value]) => (
            <option key={key} value={value}>
              {t(`appointments.statuses.${key}`)}
            </option>
          ))}
        </select>
      ),
    },
    {
      id: 'actions',
      header: t('common.actions'),
      headerClassName: 'min-w-40',
      cell: (row) => (
        <RowActions
          onView={() => onView(row)}
          onEdit={() => onEdit(row)}
          onDelete={() => deleteSelection([row.id])}
          disabled={pending}
          canView={can(PERMISSIONS.appointments.detail)}
          canEdit={can(PERMISSIONS.appointments.update) && can(PERMISSIONS.appointments.detail)}
          canDelete={can(PERMISSIONS.appointments.delete)}
        />
      ),
    },
  ];
  return (
    <>
      {dialog}
      <DataTable
        rows={rows}
        startIndex={startIndex}
        columns={columns}
        pending={pending}
        onDeleteSelected={can(PERMISSIONS.appointments.delete) ? deleteSelection : undefined}
      />
    </>
  );
}
