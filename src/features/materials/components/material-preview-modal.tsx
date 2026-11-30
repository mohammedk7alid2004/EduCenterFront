import { useTranslation } from 'react-i18next';
import { Icon, Modal } from '@/shared/components';
import { resolveMaterialFileKind } from '../utils';
import type { MaterialDto } from '../types';

export function MaterialPreviewModal({
  material,
  onClose,
}: {
  material: MaterialDto;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const kind = resolveMaterialFileKind(material.fileType, material.contentType, material.fileName);

  const iconName = kind === 'pdf' ? 'pdfFile' : kind === 'video' ? 'videoPlay' : 'imageFile';

  return (
    <Modal title={material.name || t('materials.previewTitle')} icon={iconName} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-subtle px-3 py-2 text-xs text-muted">
          <span className="truncate font-medium text-foreground">{material.fileName}</span>
          <div className="flex items-center gap-2">
            <a
              href={material.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium text-primary transition hover:bg-primary/10"
            >
              <Icon name="link" className="size-3.5" />
              {t('materials.fileActions.openNewTab')}
            </a>
            <a
              href={material.fileUrl}
              download={material.fileName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 font-medium text-card transition hover:bg-primary/90"
            >
              <Icon name="download" className="size-3.5" />
              {t('materials.fileActions.download')}
            </a>
          </div>
        </div>

        {kind === 'image' && (
          <div className="flex justify-center rounded-xl border border-border bg-subtle p-2">
            <img
              src={material.fileUrl}
              alt={material.name}
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
          </div>
        )}

        {kind === 'video' && (
          <video
            src={material.fileUrl}
            controls
            autoPlay
            playsInline
            className="max-h-[70vh] w-full rounded-xl bg-foreground object-contain"
          />
        )}

        {kind === 'pdf' && (
          <div className="overflow-hidden rounded-xl border border-border bg-subtle">
            <iframe src={material.fileUrl} title={material.name} className="h-[70vh] w-full" />
          </div>
        )}
      </div>
    </Modal>
  );
}
