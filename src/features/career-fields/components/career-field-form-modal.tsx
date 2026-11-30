import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import {
  Button,
  ErrorState,
  FeedbackDialog,
  Icon,
  Input,
  LoadingState,
  Modal,
} from '@/shared/components';
import { CAREER_FIELD_VALIDATION } from '../constants';
import { careerFieldLocalizedName } from '../utils';
import { useCareerField } from '../queries';
import { useCreateCareerField, useUpdateCareerField } from '../commands';
import { createCareerFieldSchema } from '../schemas';
import type { CareerFieldDto, CareerFieldValues } from '../types';

export function CareerFieldFormModal({
  careerField,
  onClose,
}: {
  careerField: CareerFieldDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useCareerField(careerField?.id);

  if (careerField && (query.isPending || query.error)) {
    return (
      <Modal title={t('careerFields.form.editTitle')} icon="careerFields" onClose={onClose}>
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <CareerFieldForm careerField={careerField ? query.data : undefined} onClose={onClose} />;
}

function CareerFieldForm({
  careerField,
  onClose,
}: {
  careerField?: CareerFieldDto;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const arabic = i18n.language.startsWith('ar');
  const online = useOnline();
  const [success, setSuccess] = useState(false);

  const schema = createCareerFieldSchema(t, arabic);
  const singleName = careerFieldLocalizedName(careerField?.name, i18n.language);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CareerFieldValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameAr: singleName,
      nameEn: singleName,
    },
  });

  const createMutation = useCreateCareerField();
  const updateMutation = useUpdateCareerField(careerField?.id ?? '');
  const mutation = careerField ? updateMutation : createMutation;

  const title = t(careerField ? 'careerFields.form.editTitle' : 'careerFields.form.createTitle');

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(
          careerField ? 'careerFields.feedback.updated' : 'careerFields.feedback.created',
        )}
        onClose={onClose}
      />
    );
  }

  const nameField = arabic ? 'nameAr' : 'nameEn';

  return (
    <Modal title={title} icon="careerFields" onClose={onClose} pending={mutation.isPending}>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (!online) return;
          const activeName = (arabic ? values.nameAr : values.nameEn).trim();
          mutation.mutate(
            { nameAr: activeName, nameEn: activeName },
            {
              onSuccess: () => setSuccess(true),
              onError: (error) => setServerErrors(error, setError, {}),
            },
          );
        })}
      >
        {(!online || mutation.error) && (
          <p role="alert" className="mb-5 rounded-xl bg-danger/10 p-3 text-sm text-danger">
            {!online
              ? t('errors.network')
              : t(mutation.error?.message ?? 'errors.unknown', {
                  defaultValue: mutation.error?.message,
                })}
          </p>
        )}

        <fieldset disabled={mutation.isPending} className="space-y-5">
          <Input
            {...register(nameField)}
            label={t('careerFields.fields.name')}
            placeholder={t('careerFields.form.namePlaceholder')}
            requiredAsterisk
            error={errors[nameField]?.message}
            maxLength={CAREER_FIELD_VALIDATION.nameMax}
          />
        </fieldset>

        <div className="mt-8 flex justify-end gap-4">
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
            disabled={!online}
            className="rounded-xl px-6"
          >
            {t(careerField ? 'common.saveChanges' : 'common.save')}
            <Icon name="checkCircle" className="size-5" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
