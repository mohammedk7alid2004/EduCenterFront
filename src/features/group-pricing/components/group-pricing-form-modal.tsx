import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/shared/api';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import { Button, FeedbackDialog, Icon, Input, Modal, Select } from '@/shared/components';
import { useGroupPricingGroups } from '../queries';
import { useCreateGroupPricing, useUpdateGroupPricing } from '../commands';
import { groupPricingSchema } from '../schemas';
import { PRICING_TYPE, type GroupPricingDto, type PricingTypeValue } from '../types';

interface FormValues {
  groupId: string;
  basicPrice: number;
  pricingType: PricingTypeValue;
}

export function GroupPricingFormModal({
  record,
  onClose,
}: {
  record: GroupPricingDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const online = useOnline();
  const groups = useGroupPricingGroups();
  const create = useCreateGroupPricing();
  const update = useUpdateGroupPricing();
  const mutation = record ? update : create;
  const [feedback, setFeedback] = useState(false);

  const schema = groupPricingSchema(t);
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      groupId: record?.groupId ?? '',
      basicPrice: record?.basicPrice ?? 200,
      pricingType: record?.pricingType ?? PRICING_TYPE.monthly,
    },
  });

  const serverError = errors.root?.message;

  const pricingOptions = [
    { value: PRICING_TYPE.monthly, label: t('expenses.pricingTypes.monthly') },
    { value: PRICING_TYPE.perGroup, label: t('expenses.pricingTypes.perGroup') },
  ];

  async function submit(values: FormValues) {
    try {
      const payload = {
        groupId: values.groupId,
        basicPrice: Number(values.basicPrice),
        pricingType: Number(values.pricingType) as PricingTypeValue,
      };

      if (record) await update.mutateAsync({ ...payload, id: record.id });
      else await create.mutateAsync(payload);

      setFeedback(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerErrors(error, setError);
        if (error.message && Object.keys(error.fieldErrors).length === 0) {
          setError('root', { type: 'server', message: error.message });
        }
      }
    }
  }

  return (
    <>
      <Modal
        title={t(record ? 'expenses.form.editTitle' : 'expenses.form.createTitle')}
        icon="expenses"
        size="form"
        onClose={onClose}
        pending={mutation.isPending}
      >
        <form onSubmit={(e) => void handleSubmit(submit)(e)} className="space-y-4">
          {serverError && (
            <p
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs text-danger"
            >
              {serverError}
            </p>
          )}

          <Controller
            control={control}
            name="groupId"
            render={({ field }) => (
              <Select
                id="group-pricing-group"
                label={t('expenses.fields.group')}
                requiredAsterisk
                value={field.value}
                onChange={field.onChange}
                options={(groups.data ?? []).map((group) => ({
                  id: group.id,
                  name: group.name,
                }))}
                placeholder={t(
                  groups.isLoading ? 'common.loading' : 'expenses.form.selectGroup',
                )}
                disabled={groups.isLoading}
                error={errors.groupId?.message}
              />
            )}
          />

          <Input
            label={`${t('expenses.fields.basicPrice')} (${t('expenses.currency')})`}
            requiredAsterisk
            type="number"
            min="1"
            step="any"
            placeholder="200"
            {...register('basicPrice', { valueAsNumber: true })}
            error={errors.basicPrice?.message}
          />

          <Controller
            control={control}
            name="pricingType"
            render={({ field }) => (
              <fieldset>
                <legend className="mb-2 block text-sm font-medium">
                  {t('expenses.fields.pricingType')}
                  <span className="ms-1 text-danger">*</span>
                </legend>
                <div
                  className={`flex min-h-10 flex-wrap items-center gap-x-6 gap-y-2 rounded-full border bg-card px-4 ${errors.pricingType ? 'border-danger' : 'border-muted/60'}`}
                >
                  {pricingOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                    >
                      <input
                        type="radio"
                        name={field.name}
                        value={option.value}
                        checked={Number(field.value) === option.value}
                        onChange={() => field.onChange(option.value)}
                        onBlur={field.onBlur}
                        className="size-4 accent-primary"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
                {errors.pricingType && (
                  <p role="alert" className="mt-1 text-xs text-danger">
                    {errors.pricingType.message}
                  </p>
                )}
              </fieldset>
            )}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="border border-primary/40 text-primary hover:bg-primary/5"
            >
              {t('common.cancel')}
              <Icon name="close" className="size-4" />
            </Button>
            <Button type="submit" disabled={!online || mutation.isPending}>
              {t('expenses.form.submit')}
              <Icon name="check" className="size-4" />
            </Button>
          </div>
        </form>
      </Modal>

      {feedback && (
        <FeedbackDialog
          title={t(record ? 'expenses.form.editTitle' : 'expenses.form.createTitle')}
          description={t(record ? 'expenses.feedback.updated' : 'expenses.feedback.created')}
          onClose={() => {
            setFeedback(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
