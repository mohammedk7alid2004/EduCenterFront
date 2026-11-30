import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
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
  RadioSelect,
} from '@/shared/components';
import { OUR_TEAM_VALIDATION } from '../constants';
import { ourTeamLocalizedText } from '../utils';
import { useCareerFields, useOurTeam } from '../queries';
import { useCreateOurTeam, useUpdateOurTeam } from '../commands';
import { createOurTeamSchema } from '../schemas';
import type { OurTeamDto, OurTeamValues } from '../types';

export function OurTeamFormModal({
  member,
  onClose,
}: {
  member: OurTeamDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useOurTeam(member?.id);

  if (member && (query.isPending || query.error)) {
    return (
      <Modal title={t('ourTeam.form.editTitle')} icon="ourTeam" size="form" onClose={onClose}>
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <OurTeamForm member={member ? query.data : undefined} onClose={onClose} />;
}

function OurTeamForm({
  member,
  onClose,
}: {
  member?: OurTeamDto;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const online = useOnline();
  const [success, setSuccess] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const isEdit = Boolean(member);
  const schema = createOurTeamSchema(t, isEdit);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<OurTeamValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titleAr: member?.title.ar ?? '',
      titleEn: member?.title.en ?? '',
      descriptionAr: member?.description.ar ?? '',
      descriptionEn: member?.description.en ?? '',
      careerFieldId: member?.careerFieldId ?? '',
      image: null,
      socialMediaLinks: member?.socialMediaLinks ?? [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'socialMediaLinks',
  });

  const careerFields = useCareerFields();
  const selectedFile = watch('image');
  const createMutation = useCreateOurTeam();
  const updateMutation = useUpdateOurTeam(member?.id ?? '');
  const mutation = member ? updateMutation : createMutation;

  const handleFile = useCallback(
    (file: File | null) => {
      setValue('image', file, { shouldValidate: true });
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (file) setObjectUrl(URL.createObjectURL(file));
      else setObjectUrl(null);
    },
    [setValue, objectUrl],
  );

  const title = t(member ? 'ourTeam.form.editTitle' : 'ourTeam.form.createTitle');

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(member ? 'ourTeam.feedback.updated' : 'ourTeam.feedback.created')}
        onClose={onClose}
      />
    );
  }

  const previewUrl = objectUrl ?? member?.image ?? null;

  return (
    <Modal title={title} icon="ourTeam" size="form" onClose={onClose} pending={mutation.isPending}>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (online && !careerFields.error) {
            mutation.mutate(values, {
              onSuccess: () => setSuccess(true),
              onError: (error) => setServerErrors(error, setError, {}),
            });
          }
        })}
      >
        {careerFields.error && (
          <div className="mb-5">
            <ErrorState error={careerFields.error} onRetry={() => void careerFields.refetch()} />
          </div>
        )}
        {(!online || mutation.error) && (
          <p role="alert" className="mb-5 rounded-xl bg-danger/10 p-3 text-sm text-danger">
            {!online
              ? t('errors.network')
              : t(mutation.error?.message ?? 'errors.unknown', {
                  defaultValue: mutation.error?.message,
                })}
          </p>
        )}

        <fieldset
          disabled={mutation.isPending}
          className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2"
        >
          <Input
            {...register('titleAr')}
            label={t('ourTeam.fields.titleAr')}
            placeholder={t('ourTeam.form.titleArPlaceholder')}
            error={errors.titleAr?.message}
            maxLength={OUR_TEAM_VALIDATION.titleMax}
          />
          <Input
            {...register('titleEn')}
            label={t('ourTeam.fields.titleEn')}
            placeholder={t('ourTeam.form.titleEnPlaceholder')}
            error={errors.titleEn?.message}
            maxLength={OUR_TEAM_VALIDATION.titleMax}
          />

          <div className="sm:col-span-2">
            <Controller
              name="careerFieldId"
              control={control}
              render={({ field }) => (
                <RadioSelect
                  ref={field.ref}
                  name={field.name}
                  value={field.value ?? ''}
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.value)}
                  requiredAsterisk
                  label={t('ourTeam.fields.careerField')}
                  error={errors.careerFieldId?.message}
                  options={(careerFields.data ?? []).map((item) => ({
                    id: item.id,
                    name: ourTeamLocalizedText(item.name, i18n.language),
                  }))}
                  placeholder={t(
                    careerFields.isPending
                      ? 'common.loading'
                      : (careerFields.data?.length ?? 0) === 0
                        ? 'ourTeam.form.noCareerFields'
                        : 'ourTeam.form.careerFieldPlaceholder',
                  )}
                  disabled={careerFields.isPending || Boolean(careerFields.error)}
                />
              )}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              {t('ourTeam.fields.descriptionAr')}
            </label>
            <textarea
              {...register('descriptionAr')}
              rows={3}
              maxLength={OUR_TEAM_VALIDATION.descriptionMax}
              placeholder={t('ourTeam.form.descriptionArPlaceholder')}
              className="w-full rounded-xl border border-muted/60 bg-card px-4 py-2.5 text-sm outline-none transition placeholder:text-muted/60 focus:border-primary"
            />
            {errors.descriptionAr?.message && (
              <p className="mt-1 text-xs text-danger">{errors.descriptionAr.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              {t('ourTeam.fields.descriptionEn')}
            </label>
            <textarea
              {...register('descriptionEn')}
              rows={3}
              maxLength={OUR_TEAM_VALIDATION.descriptionMax}
              placeholder={t('ourTeam.form.descriptionEnPlaceholder')}
              className="w-full rounded-xl border border-muted/60 bg-card px-4 py-2.5 text-sm outline-none transition placeholder:text-muted/60 focus:border-primary"
            />
            {errors.descriptionEn?.message && (
              <p className="mt-1 text-xs text-danger">{errors.descriptionEn.message}</p>
            )}
          </div>

          {!isEdit && (
            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">
                  {t('ourTeam.fields.socialLinks')}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => append({ platformName: '', url: '' })}
                  className="h-8 rounded-lg border border-primary/30 px-3 text-xs text-primary"
                >
                  <Icon name="plus" className="size-3.5" />
                  {t('ourTeam.form.addSocial')}
                </Button>
              </div>
              {fields.map((fieldItem, idx) => (
                <div
                  key={fieldItem.id}
                  className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[1fr_1.4fr_auto]"
                >
                  <Input
                    {...register(`socialMediaLinks.${idx}.platformName`)}
                    placeholder={t('ourTeam.form.platformPlaceholder')}
                    error={errors.socialMediaLinks?.[idx]?.platformName?.message}
                  />
                  <Input
                    {...register(`socialMediaLinks.${idx}.url`)}
                    type="url"
                    placeholder={t('ourTeam.form.urlPlaceholder')}
                    error={errors.socialMediaLinks?.[idx]?.url?.message}
                  />
                  <button
                    type="button"
                    aria-label={t('common.delete')}
                    onClick={() => remove(idx)}
                    className="grid size-10 place-items-center rounded-xl bg-danger/10 text-danger hover:bg-danger/20"
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-foreground">
              {t('ourTeam.form.uploadPhoto')}
              {!isEdit && <span className="ms-1 font-semibold text-danger">*</span>}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept={OUR_TEAM_VALIDATION.accept}
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
            {previewUrl ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-subtle p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={previewUrl}
                    alt={selectedFile?.name ?? member?.title.en ?? ''}
                    className="size-14 shrink-0 rounded-xl border border-border object-cover"
                  />
                  <p className="truncate text-xs text-muted">{t('ourTeam.form.replaceHint')}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => fileRef.current?.click()}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    {t('ourTeam.form.uploadPhoto')}
                  </Button>
                  {selectedFile && (
                    <button
                      type="button"
                      aria-label={t('common.delete')}
                      onClick={() => {
                        handleFile(null);
                        if (fileRef.current) fileRef.current.value = '';
                      }}
                      className="grid size-8 place-items-center rounded-lg bg-danger/10 text-danger hover:bg-danger/20"
                    >
                      <Icon name="close" className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  const dropped = event.dataTransfer.files?.[0] ?? null;
                  if (dropped) handleFile(dropped);
                }}
                className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-sm text-muted transition hover:border-primary hover:text-primary ${
                  dragging ? 'border-primary bg-primary/5 text-primary' : 'border-muted/40'
                }`}
              >
                <span className="grid size-10 place-items-center rounded-xl bg-iconSurface text-primary">
                  <Icon name="upload" className="size-5" />
                </span>
                <span className="font-medium text-foreground">{t('ourTeam.form.dragDrop')}</span>
                <span className="text-xs">{t('ourTeam.form.dragDropHint')}</span>
              </button>
            )}
            {errors.image?.message && (
              <p className="mt-1 text-xs text-danger">{errors.image.message}</p>
            )}
          </div>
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
            disabled={!online || Boolean(careerFields.error)}
            className="rounded-xl px-6"
          >
            {t(member ? 'common.saveChanges' : 'common.save')}
            <Icon name="checkCircle" className="size-5" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
