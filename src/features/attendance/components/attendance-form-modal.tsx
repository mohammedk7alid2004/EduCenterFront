import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import {
  Button,
  ErrorState,
  FeedbackDialog,
  Icon,
  Input,
  Modal,
  Select,
} from '@/shared/components';
import { useOnline } from '@/shared/hooks';
import { ATTENDANCE_STATUS, type AttendanceFormValues } from '../types';
import { attendanceLocalizedName, latestDateForWeekday, toIsoDate } from '../utils';
import { createAttendanceSchema } from '../schemas';
import {
  useAttendanceAppointmentOptions,
  useAttendanceEducationGrades,
  useAttendanceEducationLevels,
  useAttendanceGroupOptions,
  useAttendanceStudents,
  useRecordedAttendance,
} from '../queries';
import { useRecordAttendance } from '../commands';
export function AttendanceFormModal({ onClose }: { onClose: () => void }): JSX.Element {
  const { t, i18n } = useTranslation();
  const online = useOnline();
  const [success, setSuccess] = useState(false);
  const students = useAttendanceStudents();
  const mutation = useRecordAttendance();
  const schema = createAttendanceSchema(t);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AttendanceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentId: '',
      appointmentId: '',
      sessionDay: '',
      sessionDate: '',
      status: '',
      notes: '',
    },
  });
  const studentField = register('studentId');
  const selectedStudentId = watch('studentId');
  const selectedAppointmentId = watch('appointmentId');
  const appointments = useAttendanceAppointmentOptions(selectedStudentId);
  const selectedAppointment = appointments.data?.find(
    (appointment) => appointment.id === selectedAppointmentId,
  );
  // Grade and level are not typed on this screen: they come from the chosen group, the way the
  // payment-history form reads them off the same select-menu payload.
  const groupOptions = useAttendanceGroupOptions();
  const selectedGroup = groupOptions.data?.find((option) => option.id === selectedAppointmentId);
  const educationLevels = useAttendanceEducationLevels();
  const educationGrades = useAttendanceEducationGrades(selectedGroup?.levelId ?? undefined);
  const selectedLevel = educationLevels.data?.find((level) => level.id === selectedGroup?.levelId);
  const selectedGrade = educationGrades.data?.find((grade) => grade.id === selectedGroup?.gradeId);
  const levelOptions = selectedLevel
    ? [{ id: selectedLevel.id, name: attendanceLocalizedName(selectedLevel.name, i18n.language) }]
    : [];
  const gradeOptions = selectedGrade
    ? [{ id: selectedGrade.id, name: attendanceLocalizedName(selectedGrade.name, i18n.language) }]
    : [];
  const hasNoEnrolledGroups =
    Boolean(selectedStudentId) && !appointments.isPending && (appointments.data?.length ?? 0) === 0;
  const appointmentField = register('appointmentId');
  const sessionDayField = register('sessionDay');
  const selectedSessionDate = watch('sessionDate');
  const recorded = useRecordedAttendance(
    selectedStudentId,
    selectedAppointmentId,
    selectedSessionDate,
  );
  const lockedRecord = recorded.data?.isStatusLocked ? recorded.data : null;
  const wasLocked = useRef(false);
  useEffect(() => {
    if (lockedRecord) {
      wasLocked.current = true;
      setValue('status', lockedRecord.status);
      setValue('notes', lockedRecord.notes ?? '');
    } else if (wasLocked.current) {
      wasLocked.current = false;
      setValue('status', '');
      setValue('notes', '');
    }
  }, [lockedRecord?.id, lockedRecord?.status, lockedRecord?.notes, Boolean(lockedRecord)]); // eslint-disable-line react-hooks/exhaustive-deps
  const selectedSessionDay = watch('sessionDay');
  if (success)
    return (
      <FeedbackDialog
        title={t('attendance.recordTitle')}
        description={t('attendance.feedback.recorded')}
        onClose={onClose}
      />
    );
  return (
    <Modal
      title={t('attendance.recordTitle')}
      icon="listChecks"
      size="form"
      onClose={onClose}
      pending={mutation.isPending}
    >
      {students.error ? (
        <ErrorState error={students.error} onRetry={() => void students.refetch()} />
      ) : (
        <form
          noValidate
          onSubmit={handleSubmit((values) =>
            mutation.mutate(values, { onSuccess: () => setSuccess(true) }),
          )}
        >
          {!online && (
            <p role="alert" className="mb-5 rounded-xl bg-warning/10 p-3 text-sm text-warning">
              {t('errors.network')}
            </p>
          )}
          {mutation.error && (
            <p role="alert" className="mb-5 rounded-xl bg-danger/10 p-3 text-sm text-danger">
              {mutation.error.message}
            </p>
          )}
          <fieldset
            disabled={mutation.isPending || students.isPending}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2"
          >
            <Select
              {...studentField}
              onChange={(event) => {
                studentField.onChange(event);
                setValue('appointmentId', '');
                setValue('sessionDay', '');
                setValue('sessionDay', '');
                setValue('sessionDate', '');
              }}
              label={t('attendance.student')}
              requiredAsterisk
              error={errors.studentId?.message}
              options={(students.data ?? []).map((student) => ({
                id: student.id,
                name: student.phoneNumber
                  ? `${student.name} - ${student.phoneNumber}`
                  : student.name,
              }))}
              placeholder={t(students.isPending ? 'common.loading' : 'attendance.selectStudent')}
            />
            <Select
              {...appointmentField}
              onChange={(event) => {
                appointmentField.onChange(event);
                setValue('sessionDate', '');
              }}
              label={t('attendance.appointment')}
              requiredAsterisk
              error={errors.appointmentId?.message}
              disabled={!selectedStudentId || appointments.isPending || hasNoEnrolledGroups}
              options={(appointments.data ?? []).map((appointment) => ({
                id: appointment.id,
                name: appointment.groupName,
              }))}
              placeholder={t(
                !selectedStudentId
                  ? 'attendance.selectStudentFirst'
                  : appointments.isPending
                    ? 'common.loading'
                    : 'attendance.selectAppointment',
              )}
            />
            {hasNoEnrolledGroups && (
              <p
                role="status"
                className="rounded-xl border border-warning/30 bg-warning/10 p-3 text-xs text-warning sm:col-span-2"
              >
                {t('attendance.noGroups')}
              </p>
            )}
            <Select
              {...sessionDayField}
              onChange={(event) => {
                sessionDayField.onChange(event);
                setValue(
                  'sessionDate',
                  event.target.value ? latestDateForWeekday(Number(event.target.value)) : '',
                  { shouldValidate: true },
                );
              }}
              label={t('attendance.sessionDay')}
              requiredAsterisk
              error={errors.sessionDay?.message}
              disabled={!selectedAppointment}
              options={(selectedAppointment?.days ?? []).map((day) => ({
                id: String(day),
                name: t(`appointments.days.${day}`),
              }))}
              placeholder={t(
                selectedAppointment
                  ? 'attendance.selectSessionDay'
                  : 'attendance.selectAppointmentFirst',
              )}
            />
            <Input
              {...register('sessionDate')}
              type="date"
              max={toIsoDate(new Date())}
              label={t('attendance.sessionDate')}
              requiredAsterisk
              error={errors.sessionDate?.message}
              disabled={!selectedSessionDay}
            />
            <Select
              label={t('attendance.classroom')}
              disabled
              value={selectedAppointment?.classroomName ?? ''}
              options={
                selectedAppointment
                  ? [
                      {
                        id: selectedAppointment.classroomName,
                        name: selectedAppointment.classroomName,
                      },
                    ]
                  : []
              }
              placeholder={t('attendance.classroomAuto')}
            />
            <Select
              id="attendance-level"
              label={t('attendance.level')}
              disabled
              value={selectedLevel?.id ?? ''}
              options={levelOptions}
              placeholder={t('attendance.autoFromGroup')}
            />
            <Select
              id="attendance-grade"
              label={t('attendance.grade')}
              disabled
              value={selectedGrade?.id ?? ''}
              options={gradeOptions}
              placeholder={t('attendance.autoFromGroup')}
            />
            <fieldset disabled={Boolean(lockedRecord)} className="contents">
              <Select
                {...register('status')}
                label={t('attendance.status')}
                requiredAsterisk
                error={errors.status?.message}
                options={Object.entries(ATTENDANCE_STATUS).map(([key, value]) => ({
                  id: String(value),
                  name: t(`attendance.statuses.${key}`),
                }))}
                placeholder={t('attendance.selectStatus')}
              />
            </fieldset>
            {lockedRecord && (
              <p className="text-xs opacity-70 sm:col-span-2">{t('attendance.statusLocked')}</p>
            )}
            <div className="sm:col-span-2">
              <label htmlFor="attendance-notes" className="mb-2 block text-sm font-medium">
                {t('attendance.notes')}
              </label>
              <textarea
                {...register('notes')}
                id="attendance-notes"
                rows={4}
                placeholder={t('attendance.notesPlaceholder')}
                className="w-full resize-y rounded-2xl border border-muted/60 bg-card p-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
              {errors.notes?.message && (
                <p className="mt-1 text-xs text-danger">{errors.notes.message}</p>
              )}
            </div>
          </fieldset>
          <div className="mt-10 flex justify-end gap-4">
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl border border-primary text-primary"
              disabled={mutation.isPending}
              onClick={onClose}
            >
              {t('common.cancel')}
              <Icon name="close" className="size-4" />
            </Button>
            <Button
              type="submit"
              loading={mutation.isPending}
              disabled={!online || students.isPending || mutation.isPending || hasNoEnrolledGroups}
              className="rounded-xl px-6"
            >
              {t('common.save')}
              <Icon name="check" className="size-5" />
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
