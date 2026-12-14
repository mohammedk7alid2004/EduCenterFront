import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
  Select,
  StatusSwitch,
} from '@/shared/components';
import { GEO_VALIDATION } from '../constants';
import { useGeoItem, useSelectMenu } from '../queries';
import { useCreateGeoItem, useUpdateGeoItem } from '../commands';
import { isValidGeoImage, isValidGeoImageSize } from '../utils';
import type { GeoEntityConfig } from '../config';
import type { GeoLocalized, GeoRow, GeoValues } from '../types';

function toOptions(items: { id: string; name: GeoLocalized }[] | undefined, language: string) {
  return (items ?? []).map((item) => ({
    id: item.id,
    name: (language === 'ar' ? item.name.ar : item.name.en) ?? item.name.en ?? item.name.ar ?? '',
  }));
}

export function GeographyFormModal({
  config,
  item,
  onClose,
}: {
  config: GeoEntityConfig;
  item: GeoRow | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useGeoItem(config, item?.id);

  if (item && (query.isPending || query.error)) {
    return (
      <Modal title={t(`${config.i18n}.form.editTitle`)} icon="building" size="form" onClose={onClose}>
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <GeographyForm config={config} item={item ? query.data : undefined} onClose={onClose} />;
}

function GeographyForm({
  config,
  item,
  onClose,
}: {
  config: GeoEntityConfig;
  item?: GeoRow;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const language = i18n.language === 'ar' ? 'ar' : 'en';
  const online = useOnline();
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<GeoValues>({
    defaultValues: {
      nameAr: item?.name?.ar ?? '',
      nameEn: item?.name?.en ?? '',
      phoneCode: item && 'phoneCode' in item ? (item.phoneCode ?? '') : '',
      postalCode: item && 'postalCode' in item ? (item.postalCode ?? '') : '',
      countryId:
        item && 'country' in item
          ? (item.country?.id ?? '')
          : item && 'countryName' in item
            ? (item.countryName?.id ?? '')
            : '',
      governmentId: item && 'governmentName' in item ? (item.governmentName?.id ?? '') : '',
      cityId: item && 'cityName' in item ? (item.cityName?.id ?? '') : '',
      isActive: item?.isActive ?? true,
      image: null,
    },
  });

  const selectedFile = watch('image');
  const countryId = watch('countryId');
  const governmentId = watch('governmentId');

  const countries = useSelectMenu('countries');
  const governments = useSelectMenu('governments', countryId || undefined, Boolean(countryId));
  const cities = useSelectMenu('cities', governmentId || undefined, Boolean(governmentId));

  const createMutation = useCreateGeoItem(config);
  const updateMutation = useUpdateGeoItem(config, item?.id ?? '');
  const mutation = item ? updateMutation : createMutation;
  const title = t(item ? `${config.i18n}.form.editTitle` : `${config.i18n}.form.createTitle`);

  const handleFile = useCallback(
    (file: File | null) => {
      if (file && !isValidGeoImage(file)) {
        setError('image', { message: t('geography.validation.imageType') });
        return;
      }
      if (file && !isValidGeoImageSize(file)) {
        setError('image', { message: t('geography.validation.imageSize') });
        return;
      }
      setValue('image', file);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(file ? URL.createObjectURL(file) : null);
    },
    [setValue, setError, objectUrl, t],
  );

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(item ? `${config.i18n}.feedback.updated` : `${config.i18n}.feedback.created`)}
        onClose={onClose}
      />
    );
  }

  const previewUrl = objectUrl ?? (item && 'image' in item ? item.image : null);
  const needsCountry = config.parents.includes('country');
  const needsGovernment = config.parents.includes('government');
  const needsCity = config.parents.includes('city');

  return (
    <Modal title={title} icon="building" size="form" onClose={onClose} pending={mutation.isPending}>
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (!values.nameAr.trim() && !values.nameEn.trim()) {
            setError('nameEn', { message: t('geography.validation.nameRequired') });
            return;
          }
          if (needsCountry && !values.countryId) {
            setError('countryId', { message: t('geography.validation.countryRequired') });
            return;
          }
          if (needsGovernment && !values.governmentId) {
            setError('governmentId', { message: t('geography.validation.governmentRequired') });
            return;
          }
          if (needsCity && !values.cityId) {
            setError('cityId', { message: t('geography.validation.cityRequired') });
            return;
          }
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
            label={t(`${config.i18n}.fields.nameAr`)}
            placeholder={t(`${config.i18n}.form.nameArPlaceholder`)}
            error={errors.nameAr?.message}
            maxLength={GEO_VALIDATION.nameMax}
            className="rounded-[10px]"
          />
          <Input
            {...register('nameEn')}
            label={t(`${config.i18n}.fields.nameEn`)}
            placeholder={t(`${config.i18n}.form.nameEnPlaceholder`)}
            error={errors.nameEn?.message}
            maxLength={GEO_VALIDATION.nameMax}
            className="rounded-[10px]"
          />

          {config.hasPhoneCode && (
            <Input
              {...register('phoneCode')}
              label={t('geography.fields.phoneCode')}
              placeholder={t('geography.form.phoneCodePlaceholder')}
              error={errors.phoneCode?.message}
              maxLength={GEO_VALIDATION.codeMax}
              className="rounded-[10px]"
            />
          )}

          {config.hasPostalCode && (
            <Input
              {...register('postalCode')}
              label={t('geography.fields.postalCode')}
              placeholder={t('geography.form.postalCodePlaceholder')}
              error={errors.postalCode?.message}
              maxLength={GEO_VALIDATION.codeMax}
              className="rounded-[10px]"
            />
          )}

          {needsCountry && (
            <Controller
              name="countryId"
              control={control}
              render={({ field }) => (
                <Select
                  label={t('geography.fields.country')}
                  requiredAsterisk
                  placeholder={t('geography.form.selectCountry')}
                  options={toOptions(countries.data, language)}
                  error={errors.countryId?.message}
                  value={field.value}
                  onChange={(event) => {
                    field.onChange(event.target.value);
                    setValue('governmentId', '');
                    setValue('cityId', '');
                  }}
                />
              )}
            />
          )}

          {needsGovernment && (
            <Controller
              name="governmentId"
              control={control}
              render={({ field }) => (
                <Select
                  label={t('geography.fields.government')}
                  requiredAsterisk
                  placeholder={t('geography.form.selectGovernment')}
                  options={toOptions(governments.data, language)}
                  error={errors.governmentId?.message}
                  disabled={!countryId}
                  value={field.value}
                  onChange={(event) => {
                    field.onChange(event.target.value);
                    setValue('cityId', '');
                  }}
                />
              )}
            />
          )}

          {needsCity && (
            <Controller
              name="cityId"
              control={control}
              render={({ field }) => (
                <Select
                  label={t('geography.fields.city')}
                  requiredAsterisk
                  placeholder={t('geography.form.selectCity')}
                  options={toOptions(cities.data, language)}
                  error={errors.cityId?.message}
                  disabled={!governmentId}
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                />
              )}
            />
          )}

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex h-10 items-center justify-between rounded-[10px] border border-muted/60 bg-card px-4">
                <span className="text-sm font-medium text-foreground">
                  {t('geography.fields.status')}
                </span>
                <StatusSwitch compact active={field.value} onChange={() => field.onChange(!field.value)} />
              </div>
            )}
          />

          {config.hasImage && (
            <div className="sm:col-span-2">
              <span className="mb-2 block text-sm font-medium text-foreground">
                {t('geography.fields.image')}
              </span>
              <input
                ref={fileRef}
                type="file"
                accept={GEO_VALIDATION.accept}
                className="hidden"
                onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
              />
              {previewUrl ? (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-subtle p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={previewUrl}
                      alt={selectedFile?.name ?? t('geography.fields.image')}
                      className="size-14 shrink-0 rounded-lg border border-border object-cover"
                    />
                    <p className="truncate text-sm font-medium text-foreground">
                      {selectedFile?.name ?? t('geography.form.currentImage')}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => fileRef.current?.click()}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    {t('geography.form.uploadImage')}
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-[10px] border-2 border-dashed border-primary/60 px-4 py-8 text-sm text-primary transition hover:border-primary"
                >
                  <span className="grid size-10 place-items-center rounded-[10px] bg-iconSurface text-primary">
                    <Icon name="upload" className="size-5" />
                  </span>
                  <span className="font-medium text-foreground">{t('geography.form.dragDrop')}</span>
                  <span className="text-xs">{t('geography.form.dragDropHint')}</span>
                </button>
              )}
              {errors.image?.message && <p className="mt-1 text-xs text-danger">{errors.image.message}</p>}
            </div>
          )}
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
              : t(item ? 'geography.form.saveChanges' : 'geography.form.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
