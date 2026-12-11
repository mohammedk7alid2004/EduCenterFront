import { useRef, useState } from 'react';
import { useForm, type FieldPathValue } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, DatePicker, Icon, Modal, RadioSelect } from '@/shared/components';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import { usePaymentGroups } from '@/features/payment-history';
import { useCreateInvoice } from '../commands/invoices.commands';
import { INVOICE_REPETITION, INVOICE_WEEKDAYS } from '../constants/invoices.constants';
import { invoiceSchema, type InvoiceFormValues } from '../schemas/invoices.schema';
import type { InvoiceRepetition } from '../types/invoices.types';
import {
  formatInvoiceDate,
  formatInvoiceWeekday,
  repetitionLabels,
} from '../utils/invoices.format';

export function InvoiceForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { t, i18n } = useTranslation();
  const online = useOnline();
  const mutation = useCreateInvoice();
  const [showDates, setShowDates] = useState(false);
  const [showWeekdays, setShowWeekdays] = useState(false);
  const retry = useRef<{ key: string; id: string }>();
  const {
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: { fromDate: '', toDate: '', repetition: '', groupId: '', weekdays: [] },
  });

  const { fromDate, toDate, repetition, weekdays, groupId } = watch();
  const isGroup = repetition === String(INVOICE_REPETITION.group);
  const isDaily = repetition === String(INVOICE_REPETITION.daily);
  const groupOptions = usePaymentGroups(undefined, isGroup);
  const update = <K extends keyof InvoiceFormValues>(
    key: K,
    value: FieldPathValue<InvoiceFormValues, K>,
  ) => setValue(key, value, { shouldValidate: Boolean(errors[key]) });
  const message = (key?: string) => (key ? t(key, { defaultValue: key }) : undefined);
  const options = Object.values(INVOICE_REPETITION).map((id) => ({
    id: String(id),
    name: t(repetitionLabels[id]),
  }));
  const submit = handleSubmit(
    (values) => {
      if (!online || mutation.isPending) return;
      const payload = {
        fromDate: values.fromDate,
        toDate: values.toDate,
        repetition: Number(values.repetition) as InvoiceRepetition,
        groupId: isGroup ? values.groupId : undefined,
        weekdays: isDaily ? values.weekdays : undefined,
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
      if (invalid.fromDate || invalid.toDate) setShowDates(true);
      if (invalid.weekdays) setShowWeekdays(true);
    },
  );

  const dateLabel =
    fromDate && toDate
      ? t('invoices.dateInterval', {
          from: formatInvoiceDate(fromDate, i18n.language),
          to: formatInvoiceDate(toDate, i18n.language),
        })
      : t('invoices.selectDate');
  const weekdayLabel = weekdays.length
    ? INVOICE_WEEKDAYS.filter((day) => weekdays.includes(day))
        .map((day) => formatInvoiceWeekday(day, i18n.language))
        .join(' · ')
    : t('invoices.selectWeekdays');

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
            <div>
              <label htmlFor="invoice-date-range" className="mb-2 block text-sm font-medium">
                {t('invoices.date')} <span className="text-danger">*</span>
              </label>
              <button
                type="button"
                id="invoice-date-range"
                aria-expanded={showDates}
                aria-invalid={Boolean(errors.fromDate || errors.toDate)}
                onClick={() => setShowDates(!showDates)}
                className="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-muted/60 px-4 text-start text-sm text-primary"
              >
                <span className={fromDate && toDate ? 'truncate' : 'truncate text-muted'}>
                  {dateLabel}
                </span>
                <Icon name="chevronDown" className="size-4 shrink-0" />
              </button>
            </div>
            <RadioSelect
              label={t('invoices.repetition')}
              placeholder={t('invoices.selectRepetition')}
              requiredAsterisk
              options={options}
              value={repetition}
              error={message(errors.repetition?.message)}
              onChange={(event) => update('repetition', event.target.value)}
            />
          </div>
          {showDates && (
            <div className="grid gap-4 rounded-xl border border-border bg-subtle p-3 sm:grid-cols-2">
              <DatePicker
                label={t('invoices.from')}
                value={fromDate}
                requiredAsterisk
                error={message(errors.fromDate?.message)}
                onChange={(value) => update('fromDate', value)}
              />
              <DatePicker
                label={t('invoices.to')}
                value={toDate}
                requiredAsterisk
                minDate={fromDate}
                error={message(errors.toDate?.message)}
                onChange={(value) => update('toDate', value)}
              />
            </div>
          )}
          {isGroup && (
            <div className="space-y-2">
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
              {groupOptions.isError && (
                <Button type="button" variant="ghost" onClick={() => void groupOptions.refetch()}>
                  {t('invoices.retryGroups')}
                </Button>
              )}
            </div>
          )}
          {isDaily && (
            <div>
              <label htmlFor="invoice-weekdays" className="mb-2 block text-sm font-medium">
                {t('invoices.weekdays')} <span className="text-danger">*</span>
              </label>
              <button
                type="button"
                id="invoice-weekdays"
                aria-expanded={showWeekdays}
                aria-invalid={Boolean(errors.weekdays)}
                onClick={() => setShowWeekdays(!showWeekdays)}
                className="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-muted/60 px-4 text-start text-sm text-primary"
              >
                <span className={weekdays.length ? 'truncate' : 'truncate text-muted'}>
                  {weekdayLabel}
                </span>
                <Icon name="chevronDown" className="size-4 shrink-0" />
              </button>
              {showWeekdays && (
                <div className="mt-2 grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-2">
                  {INVOICE_WEEKDAYS.map((day) => (
                    <label key={day} className="flex cursor-pointer items-center gap-2 p-1 text-sm">
                      <input
                        type="checkbox"
                        checked={weekdays.includes(day)}
                        className="size-4 accent-primary"
                        onChange={(event) =>
                          update(
                            'weekdays',
                            event.target.checked
                              ? [...weekdays, day]
                              : weekdays.filter((value) => value !== day),
                          )
                        }
                      />
                      {formatInvoiceWeekday(day, i18n.language)}
                    </label>
                  ))}
                </div>
              )}
              {errors.weekdays && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {message(errors.weekdays.message)}
                </p>
              )}
            </div>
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
            disabled={!online || (isGroup && groupOptions.isPending)}
          >
            {t('common.save')} <Icon name="checkCircle" className="size-4" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
