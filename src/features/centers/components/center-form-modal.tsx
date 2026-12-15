import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
  StatusSwitch,
} from '@/shared/components';
import { CENTER_VALIDATION } from '../constants';
import { useCenter } from '../queries';
import { useCreateCenter, useUpdateCenter } from '../commands';
import { createCenterSchema } from '../schemas';
import type { CenterDto, CenterValues } from '../types';

export function CenterFormModal({
  center,
  onClose,
}: {
  center: CenterDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useCenter(center?.id);

  if (center && (query.isPending || query.error)) {
    return (
      <Modal title={t('centers.form.editTitle')} icon="building" size="form" onClose={onClose}>
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <CenterForm center={center ? query.data : undefined} onClose={onClose} />;
}

function CenterForm({ center, onClose }: { center?: CenterDto; onClose: () => void }): JSX.Element {
  const { t } = useTranslation();
  const online = useOnline();
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const isEdit = Boolean(center);
  const schema = createCenterSchema(t, isEdit);
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CenterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameAr: center?.name?.ar ?? '',
      nameEn: center?.name?.en ?? '',
      email: center?.email ?? '',
      password: '',
      isActive: center?.isActive ?? true,
      image: null,
    },
  });

  const selectedFile = watch('image');
  const createMutation = useCreateCenter();
  const updateMutation = useUpdateCenter(center?.id ?? '');
  const mutation = center ? updateMutation : createMutation;
  const title = t(center ? 'centers.form.editTitle' : 'centers.form.createTitle');

  const handleFile = useCallback(
    (file: File | null) => {
      setValue('image', file, { shouldValidate: true });
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(file ? URL.createObjectURL(file) : null);
    },
    [setValue, objectUrl],
  );

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(center ? 'centers.feedback.updated' : 'centers.feedback.created')}
        onClose={onClose}
      />
    );
  }

  const previewUrl = objectUrl ?? center?.image ?? null;

  return (
    <Modal title={title} icon="building" size="form" onClose={onClose} pending={mutation.isPending}>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (online) {
            mutation.mutate(values, {
              onSuccess: () => setSuccess(true),
              onError: (error) => setServerErrors(error, setError, {}),
            });
          }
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

        <fieldset
          disabled={mutation.isPending}
          className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2"
        >
          <Input
            {...register('nameAr')}
            label={t('centers.fields.nameAr')}
            placeholder={t('centers.form.nameArPlaceholder')}
            error={errors.nameAr?.message}
            maxLength={CENTER_VALIDATION.nameMax}
            className="rounded-[10px]"
          />
          <Input
            {...register('nameEn')}
            label={t('centers.fields.nameEn')}
            placeholder={t('centers.form.nameEnPlaceholder')}
            error={errors.nameEn?.message}
            maxLength={CENTER_VALIDATION.nameMax}
            className="rounded-[10px]"
          />
          <Input
            {...register('email')}
            type="email"
            label={t('centers.fields.email')}
            placeholder={t('centers.form.emailPlaceholder')}
            error={errors.email?.message}
            maxLength={CENTER_VALIDATION.emailMax}
            className="rounded-[10px]"
          />
          <Input
            {...register('password')}
            type="password"
            label={t('centers.fields.password')}
            placeholder={t(center ? 'centers.form.passwordKeep' : 'centers.form.passwordPlaceholder')}
            error={errors.password?.message}
            className="rounded-[10px]"
          />
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex h-10 items-center justify-between rounded-[10px] border border-muted/60 bg-card px-4">
                <span className="text-sm font-medium text-foreground">
                  {t('centers.fields.status')}
                </span>
                <StatusSwitch
                  compact
                  active={field.value}
                  onChange={() => field.onChange(!field.value)}
                />
              </div>
            )}
          />
          <div className="sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-foreground">
              {t('centers.fields.image')}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept={CENTER_VALIDATION.accept}
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
            {previewUrl ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-subtle p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={previewUrl}
                    alt={selectedFile?.name ?? t('centers.fields.image')}
                    className="size-14 shrink-0 rounded-lg border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {selectedFile?.name ?? t('centers.form.currentImage')}
                    </p>
                    <p className="text-xs text-muted">{t('centers.form.replaceHint')}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => fileRef.current?.click()}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs"
                >
                  {t('centers.form.uploadImage')}
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center gap-2 rounded-[10px] border-2 border-dashed border-primary/60 px-4 py-8 text-sm text-primary transition hover:border-primary hover:text-primary"
              >
                <span className="grid size-10 place-items-center rounded-[10px] bg-iconSurface text-primary">
                  <Icon name="upload" className="size-5" />
                </span>
                <span className="font-medium text-foreground">{t('centers.form.dragDrop')}</span>
                <span className="text-xs">{t('centers.form.dragDropHint')}</span>
              </button>
            )}
            {errors.image?.message && <p className="mt-1 text-xs text-danger">{errors.image.message}</p>}
          </div>
        </fieldset>

        <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={mutation.isPending}
            className="rounded-lg border border-primary px-4 text-primary"
          >
            {t('common.cancel')}
          </Button>
          <Button type="submit" disabled={mutation.isPending || !online}>
            {mutation.isPending
              ? t('common.saving')
              : t(center ? 'centers.form.saveChanges' : 'centers.form.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
