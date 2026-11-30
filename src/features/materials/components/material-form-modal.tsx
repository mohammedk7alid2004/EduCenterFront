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
  RadioSelect,
  StatusSwitch,
} from '@/shared/components';
import { MATERIAL_VALIDATION } from '../constants';
import {
  classifyLocalMaterialFile,
  materialLocalizedName,
  resolveMaterialFileKind,
} from '../utils';
import { useMaterial, useMaterialGrades, useMaterialGroups, useMaterialLevels } from '../queries';
import { useCreateMaterial, useUpdateMaterial } from '../commands';
import { createMaterialSchema } from '../schemas';
import type { MaterialDto, MaterialFileKind, MaterialValues } from '../types';

export function MaterialFormModal({
  material,
  onClose,
}: {
  material: MaterialDto | null;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useMaterial(material?.id);

  if (material && (query.isPending || query.error)) {
    return (
      <Modal
        title={t('materials.form.editTitle')}
        icon="materialFile"
        size="form"
        onClose={onClose}
      >
        {query.isPending ? (
          <LoadingState />
        ) : (
          <ErrorState error={query.error!} onRetry={() => void query.refetch()} />
        )}
      </Modal>
    );
  }

  return <MaterialForm material={material ? query.data : undefined} onClose={onClose} />;
}

function MaterialForm({
  material,
  onClose,
}: {
  material?: MaterialDto;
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

  const isEdit = Boolean(material);
  const schema = createMaterialSchema(t, isEdit);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<MaterialValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: material?.name ?? '',
      groupId: material?.groupId ?? '',
      levelId: material?.levelId ?? '',
      gradeId: material?.gradeId ?? '',
      isActive: material?.isActive ?? true,
      file: null,
    },
  });

  const groupId = watch('groupId');
  const levelId = watch('levelId');
  const selectedFile = watch('file');

  const groups = useMaterialGroups();
  const levels = useMaterialLevels();
  const grades = useMaterialGrades(levelId || undefined);

  const selectedGroup = groupId ? groups.data?.find((g) => g.id === groupId) : undefined;
  const hasGroup = Boolean(groupId);

  useEffect(() => {
    if (!groupId || !selectedGroup) return;
    setValue('levelId', selectedGroup.levelId ?? '', { shouldValidate: false });
    setValue('gradeId', selectedGroup.gradeId ?? '', { shouldValidate: false });
  }, [groupId, selectedGroup, levels.data, grades.data, setValue]);

  const createMutation = useCreateMaterial();
  const updateMutation = useUpdateMaterial(material?.id ?? '');
  const mutation = material ? updateMutation : createMutation;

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

  const title = t(material ? 'materials.form.editTitle' : 'materials.form.createTitle');
  const optionError = groups.error ?? levels.error ?? (levelId ? grades.error : null);

  if (success) {
    return (
      <FeedbackDialog
        title={title}
        description={t(material ? 'materials.feedback.updated' : 'materials.feedback.created')}
        onClose={onClose}
      />
    );
  }

  const activeKind: MaterialFileKind | null = selectedFile
    ? classifyLocalMaterialFile(selectedFile)
    : material
      ? resolveMaterialFileKind(material.fileType, material.contentType, material.fileName)
      : null;

  const activePreviewUrl = objectUrl ?? material?.fileUrl ?? null;
  const activeFileName = selectedFile?.name ?? material?.fileName ?? '';

  return (
    <Modal
      title={title}
      icon="materialFile"
      size="form"
      onClose={onClose}
      pending={mutation.isPending}
    >
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (online && !optionError) {
            mutation.mutate(
              {
                ...values,
                levelId: selectedGroup?.levelId ?? values.levelId,
                gradeId: selectedGroup?.gradeId ?? values.gradeId,
              },
              {
                onSuccess: () => setSuccess(true),
                onError: (error) => setServerErrors(error, setError, {}),
              },
            );
          }
        })}
      >
        {optionError && (
          <div className="mb-5">
            <ErrorState
              error={optionError}
              onRetry={() => {
                void groups.refetch();
                void levels.refetch();
                if (levelId) void grades.refetch();
              }}
            />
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
          className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2"
        >
          <Input
            {...register('name')}
            label={t('materials.fields.name')}
            placeholder={t('materials.form.namePlaceholder')}
            requiredAsterisk
            error={errors.name?.message}
            maxLength={MATERIAL_VALIDATION.nameMax}
          />
          <Controller
            name="groupId"
            control={control}
            render={({ field }) => (
              <RadioSelect
                ref={field.ref}
                name={field.name}
                value={field.value ?? ''}
                onBlur={field.onBlur}
                onChange={(event) => {
                  const nextId = event.target.value;
                  field.onChange(nextId);
                  const match = groups.data?.find((g) => g.id === nextId);
                  setValue('levelId', nextId && match?.levelId ? match.levelId : '', {
                    shouldValidate: false,
                  });
                  setValue('gradeId', nextId && match?.gradeId ? match.gradeId : '', {
                    shouldValidate: false,
                  });
                }}
                clearable
                label={t('materials.fields.group')}
                error={errors.groupId?.message}
                options={(groups.data ?? []).map((g) => ({ id: g.id, name: g.name }))}
                placeholder={t(
                  groups.isPending ? 'common.loading' : 'materials.form.groupPlaceholder',
                )}
                disabled={groups.isPending || Boolean(groups.error)}
              />
            )}
          />
          <Controller
            name="levelId"
            control={control}
            render={({ field }) => (
              <RadioSelect
                ref={field.ref}
                name={field.name}
                value={field.value ?? ''}
                onBlur={field.onBlur}
                onChange={(event) => {
                  field.onChange(event.target.value);
                  setValue('gradeId', '', { shouldValidate: false });
                }}
                clearable={!hasGroup}
                requiredAsterisk
                label={t('materials.fields.level')}
                error={errors.levelId?.message}
                options={(levels.data ?? []).map((l) => ({
                  id: l.id,
                  name: materialLocalizedName(l.name, i18n.language),
                }))}
                placeholder={t(
                  levels.isPending ? 'common.loading' : 'materials.form.levelPlaceholder',
                )}
                disabled={hasGroup || levels.isPending || Boolean(levels.error)}
              />
            )}
          />
          <Controller
            name="gradeId"
            control={control}
            render={({ field }) => (
              <RadioSelect
                ref={field.ref}
                name={field.name}
                value={field.value ?? ''}
                onBlur={field.onBlur}
                onChange={(event) => field.onChange(event.target.value)}
                clearable={!hasGroup}
                requiredAsterisk
                label={t('materials.fields.grade')}
                error={errors.gradeId?.message}
                options={(grades.data ?? []).map((g) => ({
                  id: g.id,
                  name: materialLocalizedName(g.name, i18n.language),
                }))}
                placeholder={t(
                  !levelId
                    ? 'materials.form.selectLevelFirst'
                    : grades.isPending
                      ? 'common.loading'
                      : 'materials.form.gradePlaceholder',
                )}
                disabled={hasGroup || !levelId || grades.isPending || Boolean(grades.error)}
              />
            )}
          />
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex h-[50px] items-center justify-between rounded-xl border border-border bg-card px-4">
                <span className="text-sm font-medium text-foreground">
                  {t('materials.fields.status')}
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
            <span className="mb-1 block text-sm font-medium text-foreground">
              {t('materials.form.uploadFile')}
              {!isEdit && <span className="text-danger"> *</span>}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept={MATERIAL_VALIDATION.accept}
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
            />
            {activePreviewUrl && activeFileName ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-subtle p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {activeKind === 'image' ? (
                    <img
                      src={activePreviewUrl}
                      alt={activeFileName}
                      className="size-14 shrink-0 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-iconSurface">
                      <Icon
                        name={activeKind === 'pdf' ? 'pdfFile' : 'videoPlay'}
                        className={`size-6 ${activeKind === 'pdf' ? 'text-danger' : 'text-primary'}`}
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{activeFileName}</p>
                    <p className="text-xs text-muted">
                      {activeKind ? t(`materials.fileTypes.${activeKind}`) : ''} ·{' '}
                      {t('materials.form.replaceHint')}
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
                    {t('materials.form.uploadFile')}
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
                <span className="font-medium text-foreground">{t('materials.form.dragDrop')}</span>
                <span className="text-xs">{t('materials.form.dragDropHint')}</span>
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
            disabled={!online || Boolean(optionError)}
            className="rounded-xl px-6"
          >
            {t(material ? 'common.saveChanges' : 'common.save')}
            <Icon name="checkCircle" className="size-5" />
          </Button>
        </div>
      </form>
    </Modal>
  );
}
