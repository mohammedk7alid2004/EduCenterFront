import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useOnline } from '@/shared/hooks';
import { setServerErrors } from '@/shared/utils';
import {
  Button,
  DatePicker,
  ErrorState,
  FeedbackDialog,
  Icon,
  Input,
  LoadingState,
  Modal,
  StatusSwitch,
} from '@/shared/components';
import { BANNER_VALIDATION } from '../constants';
import { classifyLocalBannerFile, normalizeBannerDateInput, resolveBannerFileKind } from '../utils';
import { useBanner } from '../queries';
import { useCreateBanner, useUpdateBanner } from '../commands';
import { createBannerSchema } from '../schemas';
import type { BannerDto, BannerFileKind, BannerValues } from '../types';

export function BannerFormModal({
  banner,
  onClose,
}: {
  banner: BannerDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useBanner(banner?.id);

  if (banner && (query.isPending || query.error)) {
    return (
      <Modal title={t('banners.form.editTitle')} icon="banners" size="form" onClose={onClose}>
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <BannerForm banner={banner ? query.data : undefined} onClose={onClose} />;
}

function BannerForm({ banner, onClose }: { banner?: BannerDto; onClose: () => void }): JSX.Element {
  const { t } = useTranslation();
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

  const isEdit = Boolean(banner);
  const schema = createBannerSchema(t, isEdit);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<BannerValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      redirectLink: banner?.redirectLink ?? '',
      startDate: normalizeBannerDateInput(banner?.startDate),
      endDate: normalizeBannerDateInput(banner?.endDate),
      isActive: banner?.isActive ?? true,
      file: null,
    },
  });

  const selectedFile = watch('file');
  const startDate = watch('startDate');
  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner(banner?.id ?? '');
  const mutation = banner ? updateMutation : createMutation;

  const handleFile = useCallback(
    (file: File | null) => {
      setValue('file', file, { shouldValidate: true });
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (file) {
        setObjectUrl(URL.createObjectURL(file));
      } else {
        setObjectUrl(null);
      }
    },
    [setValue, objectUrl],
  );

  const title = t(banner ? 'banners.form.editTitle' : 'banners.form.createTitle');

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(banner ? 'banners.feedback.updated' : 'banners.feedback.created')}
        onClose={onClose}
      />
    );
  }

  const activeKind: BannerFileKind | null = selectedFile
    ? classifyLocalBannerFile(selectedFile)
    : banner
      ? resolveBannerFileKind(banner.fileType, banner.contentType, banner.fileName)
      : null;

  const activePreviewUrl = objectUrl ?? banner?.fileUrl ?? null;
  const activeFileName = selectedFile?.name ?? banner?.fileName ?? '';

  return (
    <Modal title={title} icon="banners" size="form" onClose={onClose} pending={mutation.isPending}>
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
          <div className="sm:col-span-2">
            <Input
              {...register('redirectLink')}
              type="url"
              label={t('banners.fields.redirectLink')}
              placeholder={t('banners.form.redirectLinkPlaceholder')}
              error={errors.redirectLink?.message}
              maxLength={BANNER_VALIDATION.redirectLinkMax}
            />
          </div>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                id="banner-start-date"
                label={t('banners.fields.startDate')}
                placeholder={t('banners.form.startDatePlaceholder')}
                requiredAsterisk
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.startDate?.message}
              />
            )}
          />
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                id="banner-end-date"
                label={t('banners.fields.endDate')}
                placeholder={t('banners.form.endDatePlaceholder')}
                requiredAsterisk
                value={field.value}
                minDate={startDate || undefined}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.endDate?.message}
              />
            )}
          />
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex h-10 items-center justify-between rounded-full border border-muted/60 bg-card px-4">
                <span className="text-sm font-medium text-foreground">
                  {t('banners.fields.status')}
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
              {t('banners.form.uploadFile')}
              {!isEdit && <span className="ms-1 font-semibold text-danger">*</span>}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept={BANNER_VALIDATION.accept}
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
            {activePreviewUrl && activeFileName ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-subtle p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {activeKind === 'video' ? (
                    <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-iconSurface">
                      <Icon name="videoPlay" className="size-6 text-primary" />
                    </div>
                  ) : (
                    <img
                      src={activePreviewUrl}
                      alt={activeFileName}
                      className="size-14 shrink-0 rounded-lg border border-border object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{activeFileName}</p>
                    <p className="text-xs text-muted">
                      {activeKind ? t(`banners.fileTypes.${activeKind}`) : ''} ·{' '}
                      {t('banners.form.replaceHint')}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => fileRef.current?.click()}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    {t('banners.form.uploadFile')}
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
                  const droppedFile = event.dataTransfer.files?.[0] ?? null;
                  if (droppedFile) handleFile(droppedFile);
                }}
                className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-sm text-muted transition hover:border-primary hover:text-primary ${
                  dragging ? 'border-primary bg-primary/5 text-primary' : 'border-muted/40'
                }`}
              >
                <span className="grid size-10 place-items-center rounded-xl bg-iconSurface text-primary">
                  <Icon name="upload" className="size-5" />
                </span>
                <span className="font-medium text-foreground">{t('banners.form.dragDrop')}</span>
                <span className="text-xs">{t('banners.form.dragDropHint')}</span>
              </button>
            )}
            {errors.file?.message && (
              <p className="mt-1 text-xs text-danger">{errors.file.message}</p>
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
            disabled={!online}
            className="rounded-xl px-6"
          >
            {t(banner ? 'common.saveChanges' : 'common.save')}
            <Icon name="checkCircle" className="size-5" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
