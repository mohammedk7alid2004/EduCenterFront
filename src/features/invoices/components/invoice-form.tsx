import { useRef, useState } from 'react';
import { useForm, type FieldPathValue } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, DatePicker, Icon, Modal, RadioSelect } from '@/shared/components';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import { usePaymentGroups } from '@/features/payment-history';
import { useTeachers } from '@/features/teachers';
import { useCreateInvoice } from '../commands/invoices.commands';
import { INVOICE_PARTY, INVOICE_REPETITION } from '../constants/invoices.constants';
import { invoiceSchema, type InvoiceFormValues } from '../schemas/invoices.schema';
import type { InvoiceParty, InvoiceRepetition } from '../types/invoices.types';
import { formatInvoiceDate, partyLabels, repetitionLabels } from '../utils/invoices.format';

/** The month input gives yyyy-mm; an invoice covers the first to the last day of it. */
function monthRange(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);
  if (!year || !monthNumber) return null;
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const last = new Date(Date.UTC(year, monthNumber, 0));
  const iso = (date: Date) => date.toISOString().slice(0, 10);
  return { from: iso(first), to: iso(last) };
}

export function InvoiceForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t } = useTranslation();
  const online = useOnline();
  const mutation = useCreateInvoice();
  const [month, setMonth] = useState('');
  const retry = useRef<{ key: string; id: string }>();
  const {
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      fromDate: '',
      toDate: '',
      repetition: '',
      party: String(INVOICE_PARTY.center),
      groupId: '',
      teacherId: '',
    },
  });

  const { fromDate, repetition, party, groupId, teacherId } = watch();
  const isSession = repetition === String(INVOICE_REPETITION.group);
  const isMonthly = repetition === String(INVOICE_REPETITION.monthly);
  const isTeacherCopy = party === String(INVOICE_PARTY.teacher);
  const groupOptions = usePaymentGroups(undefined, isSession);
  const teacherOptions = useTeachers({ pageSize: 100 }, isTeacherCopy);
  const update = <K extends keyof InvoiceFormValues>(
    key: K,
    value: FieldPathValue<InvoiceFormValues, K>,
  ) => setValue(key, value, { shouldValidate: Boolean(errors[key]) });
  const message = (key?: string) => (key ? t(key, { defaultValue: key }) : undefined);
  const repetitionOptions = Object.values(INVOICE_REPETITION).map((id) => ({
    id: String(id),
    name: t(repetitionLabels[id]),
  }));
  const partyOptions = Object.values(INVOICE_PARTY).map((id) => ({
    id: String(id),
    name: t(partyLabels[id]),
  }));

  /** A month and a single day are different ranges, so switching type starts the date over. */
  function selectRepetition(value: string) {
    if (value === repetition) return;
    setMonth('');
    update('fromDate', '');
    update('toDate', '');
    update('repetition', value);
  }

  function selectDate(value: string) {
    update('fromDate', value);
    update('toDate', value);
  }

  function selectMonth(value: string) {
    setMonth(value);
    const range = monthRange(value);
    if (!range) return;
    update('fromDate', range.from);
    update('toDate', range.to);
  }

  const submit = handleSubmit(
    (values) => {
      if (!online || mutation.isPending) return;
      const payload = {
        fromDate: values.fromDate,
        toDate: values.toDate,
        repetition: Number(values.repetition) as InvoiceRepetition,
        party: Number(values.party) as InvoiceParty,
        groupId: isSession ? values.groupId : undefined,
        teacherId: isTeacherCopy ? values.teacherId : undefined,
      };
      const key = JSON.stringify(payload);
      if (retry.current?.key !== key) retry.current = { key, id: crypto.randomUUID() };
      mutation.mutate(
        { ...payload, requestId: retry.current.id },
        {
          onSuccess,
          onError: (error) => setServerErrors(error, setError),
        },
      );
    },
    (invalid) => {
      if (invalid.fromDate || invalid.toDate) setMonth(month);
    },
  );

  return (
    <Modal
      title={t('invoices.create')}
      icon="invoice"
      size="form"
      pending={mutation.isPending}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-5" aria-busy={mutation.isPending}>
        <fieldset disabled={mutation.isPending} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <RadioSelect
              label={t('invoices.repetition')}
              placeholder={t('invoices.selectRepetition')}
              requiredAsterisk
              options={repetitionOptions}
              value={repetition}
              error={message(errors.repetition?.message)}
              onChange={(event) => selectRepetition(event.target.value)}
            />
            <RadioSelect
              label={t('invoices.party')}
              placeholder={t('invoices.selectParty')}
              requiredAsterisk
              options={partyOptions}
              value={party}
              error={message(errors.party?.message)}
              onChange={(event) => update('party', event.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {isMonthly ? (
              <div>
                <label htmlFor="invoice-month" className="mb-2 block text-sm font-medium">
                  {t('invoices.month')} <span className="text-danger">*</span>
                </label>
                <input
                  id="invoice-month"
                  type="month"
                  value={month}
                  aria-invalid={Boolean(errors.fromDate || errors.toDate)}
                  onChange={(event) => selectMonth(event.target.value)}
                  className="h-10 w-full rounded-full border border-muted/60 px-4 text-sm text-primary"
                />
                {(errors.fromDate || errors.toDate) && (
                  <p role="alert" className="mt-1 text-xs text-danger">
                    {message(errors.fromDate?.message ?? errors.toDate?.message)}
                  </p>
                )}
              </div>
            ) : (
              <DatePicker
                label={t('invoices.date')}
                value={fromDate}
                requiredAsterisk
                error={message(errors.fromDate?.message ?? errors.toDate?.message)}
                onChange={selectDate}
              />
            )}
            {isSession && (
              <RadioSelect
                label={t('invoices.group')}
                requiredAsterisk
                placeholder={t(groupOptions.isPending ? 'common.loading' : 'invoices.selectGroup')}
                value={groupId}
                options={groupOptions.data ?? []}
                disabled={groupOptions.isPending}
                error={message(errors.groupId?.message)}
                onChange={(event) => update('groupId', event.target.value)}
              />
            )}
            {isTeacherCopy && (
              <RadioSelect
                label={t('invoices.teacher')}
                requiredAsterisk
                placeholder={t(teacherOptions.isPending ? 'common.loading' : 'invoices.selectTeacher')}
                value={teacherId}
                options={(teacherOptions.data?.items ?? []).map((teacher) => ({
                  id: teacher.id,
                  name: teacher.name,
                }))}
                disabled={teacherOptions.isPending}
                error={message(errors.teacherId?.message)}
                onChange={(event) => update('teacherId', event.target.value)}
              />
            )}
          </div>

          <p className="text-xs text-muted">
            {isTeacherCopy ? t('invoices.teacherCopyHint') : t('invoices.centerCopyHint')}
          </p>
          {!isMonthly && fromDate && (
            <p className="text-xs text-muted">
              {t('invoices.dateRange', { range: formatInvoiceDate(fromDate) })}
            </p>
          )}
        </fieldset>
        {!online && (
          <p role="status" className="text-sm text-muted">
            {t('errors.network')}
          </p>
        )}
        {mutation.error && (
          <p role="alert" className="text-sm text-danger">
            {message(mutation.error.message)}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="ghost"
            disabled={mutation.isPending}
            onClick={onClose}
            className="border border-primary text-primary"
          >
            {t('common.cancel')} <Icon name="close" className="size-4" />
          </Button>
          <Button
            type="submit"
            loading={mutation.isPending}
            disabled={!online || (isSession && groupOptions.isPending)}
          >
            {t('common.save')} <Icon name="checkCircle" className="size-4" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
