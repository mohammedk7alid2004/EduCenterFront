import { useTranslation } from 'react-i18next';
import {
  DetailField,
  ErrorState,
  Icon,
  LoadingState,
  Modal,
  StatusBadge,
} from '@/shared/components';
import { useMaterial } from '../queries';
import { materialLocalizedName, resolveMaterialFileKind } from '../utils';
import type { MaterialDto } from '../types';

export function ViewMaterialModal({
  id,
  onClose,
  onPreviewFile,
}: {
  id: string;
  onClose: () => void;
  onPreviewFile: (material: MaterialDto) => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = useMaterial(id);
  const row = query.data;

  const kind = row ? resolveMaterialFileKind(row.fileType, row.contentType, row.fileName) : null;

  return (
    <Modal title={t('materials.viewTitle')} icon="materialFile" onClose={onClose}>
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('materials.fields.shortName')}>{row.name}</DetailField>
          <DetailField label={t('materials.fields.group')}>
            {row.groupName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('materials.fields.level')}>
            {row.levelName
              ? materialLocalizedName(row.levelName, i18n.language)
              : t('common.noValue')}
          </DetailField>
          <DetailField label={t('materials.fields.grade')}>
            {row.gradeName
              ? materialLocalizedName(row.gradeName, i18n.language)
              : t('common.noValue')}
          </DetailField>
          <DetailField label={t('materials.fields.subject')}>
            {row.subjectName
              ? materialLocalizedName(row.subjectName, i18n.language)
              : t('common.noValue')}
          </DetailField>
          <DetailField label={t('materials.fields.teacher')}>
            {row.teacherName || t('common.noValue')}
          </DetailField>
          <DetailField label={t('materials.fields.status')}>
            <StatusBadge active={row.isActive} />
          </DetailField>
          <div className="sm:col-span-2">
            <DetailField label={t('materials.fields.file')}>
              {row.fileUrl && kind ? (
                <button
                  type="button"
                  onClick={() => onPreviewFile(row)}
                  className="mt-1 inline-flex items-center gap-3 rounded-xl border border-border bg-subtle p-2.5 text-start transition hover:border-primary hover:bg-primary/5"
                >
                  {kind === 'image' ? (
                    <img
                      src={row.fileUrl}
                      alt={row.fileName}
                      className="size-12 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid size-12 place-items-center rounded-lg bg-iconSurface">
                      <Icon
                        name={kind === 'pdf' ? 'pdfFile' : 'videoPlay'}
                        className={`size-6 ${kind === 'pdf' ? 'text-danger' : 'text-primary'}`}
                      />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {row.fileName}
                    </span>
                    <span className="block text-xs text-primary">
                      {t(
                        kind === 'pdf'
                          ? 'materials.fileActions.openPdf'
                          : kind === 'video'
                            ? 'materials.fileActions.playVideo'
                            : 'materials.fileActions.viewImage',
                      )}
                    </span>
                  </span>
                </button>
              ) : (
                t('common.noValue')
              )}
            </DetailField>
          </div>
        </dl>
      ) : null}
    </Modal>
  );
}
