import { useTranslation } from 'react-i18next';
import { Icon, Modal } from '@/shared/components';
import { resolveBannerFileKind } from '../utils';
import type { BannerDto } from '../types';

export function BannerPreviewModal({
  banner,
  onClose,
}: {
  banner: BannerDto;
  onClose: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const kind = resolveBannerFileKind(banner.fileType, banner.contentType, banner.fileName);

  return (
    <Modal title={t('banners.previewTitle')} icon="banners" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-subtle px-3 py-2 text-xs text-muted">
          <span className="truncate font-medium text-foreground">{banner.fileName}</span>
          <div className="flex items-center gap-2">
            <a
              href={banner.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 font-medium text-primary transition hover:bg-primary/10"
            >
              <Icon name="link" className="size-3.5" />
              {t('banners.fileActions.openNewTab')}
            </a>
            <a
              href={banner.fileUrl}
              download={banner.fileName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 font-medium text-card transition hover:bg-primary/90"
            >
              <Icon name="download" className="size-3.5" />
              {t('banners.fileActions.download')}
            </a>
          </div>
        </div>

        {kind === 'video' ? (
          <video
            src={banner.fileUrl}
            controls
            autoPlay
            playsInline
            className="max-h-[70vh] w-full rounded-xl bg-foreground object-contain"
          />
        ) : (
          <div className="flex justify-center rounded-xl border border-border bg-subtle p-2">
            <img
              src={banner.fileUrl}
              alt={banner.fileName}
              className="max-h-[70vh] w-auto rounded-lg object-contain"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
