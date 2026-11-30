import { useTranslation } from 'react-i18next';
import {
  DetailField,
  ErrorState,
  Icon,
  LoadingState,
  Modal,
  StatusBadge,
} from '@/shared/components';
import { useBanner } from '../queries';
import { formatBannerDate, resolveBannerFileKind } from '../utils';
import type { BannerDto } from '../types';

export function ViewBannerModal({
  id,
  onClose,
  onPreviewFile,
}: {
  id: string;
  onClose: () => void;
  onPreviewFile: (banner: BannerDto) => void;
}): JSX.Element {
  const { t } = useTranslation();
  const query = useBanner(id);
  const row = query.data;
  const kind = row ? resolveBannerFileKind(row.fileType, row.contentType, row.fileName) : null;

  return (
    <Modal title={t('banners.viewTitle')} icon="banners" onClose={onClose}>
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('banners.fields.redirectLink')}>
            {row.redirectLink ? (
              <a
                href={row.redirectLink}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all font-medium text-primary underline-offset-2 hover:underline"
              >
                {row.redirectLink}
              </a>
            ) : (
              t('common.noValue')
            )}
          </DetailField>
          <DetailField label={t('banners.fields.startDate')}>
            <bdi>{formatBannerDate(row.startDate) || t('common.noValue')}</bdi>
          </DetailField>
          <DetailField label={t('banners.fields.endDate')}>
            <bdi>{formatBannerDate(row.endDate) || t('common.noValue')}</bdi>
          </DetailField>
          <DetailField label={t('banners.fields.status')}>
            <StatusBadge active={row.isActive} />
          </DetailField>
          <div className="sm:col-span-2">
            <DetailField label={t('banners.fields.file')}>
              {row.fileUrl && kind ? (
                <button
                  type="button"
                  onClick={() => onPreviewFile(row)}
                  aria-label={t('banners.fileActions.preview')}
                  className="relative mt-1 block size-14 overflow-hidden rounded-xl border border-border bg-subtle transition hover:ring-2 hover:ring-primary/30"
                >
                  {kind === 'video' ? (
                    <>
                      <video src={row.fileUrl} muted className="h-full w-full object-cover" />
                      <span className="absolute inset-0 grid place-items-center bg-overlay/30 text-card">
                        <Icon name="videoPlay" className="size-6" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={row.fileUrl}
                      alt={row.fileName}
                      className="h-full w-full object-cover"
                    />
                  )}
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
