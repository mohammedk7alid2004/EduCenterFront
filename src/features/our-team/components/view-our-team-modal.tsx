import { useTranslation } from 'react-i18next';
import { DetailField, ErrorState, LoadingState, Modal, StatusBadge } from '@/shared/components';
import { useOurTeam } from '../queries';
import { ourTeamLocalizedText } from '../utils';

export function ViewOurTeamModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const query = useOurTeam(id);
  const row = query.data;

  return (
    <Modal title={t('ourTeam.viewTitle')} icon="ourTeam" onClose={onClose}>
      {query.isPending ? (
        <LoadingState />
      ) : query.error ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : row ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <DetailField label={t('ourTeam.fields.titleAr')}>
            {row.title.ar || t('common.noValue')}
          </DetailField>
          <DetailField label={t('ourTeam.fields.titleEn')}>
            {row.title.en || t('common.noValue')}
          </DetailField>
          <DetailField label={t('ourTeam.fields.careerField')}>
            {ourTeamLocalizedText(row.careerField, i18n.language) || t('common.noValue')}
          </DetailField>
          <DetailField label={t('ourTeam.fields.status')}>
            <StatusBadge active={row.isActive} />
          </DetailField>
          <div className="sm:col-span-2">
            <DetailField label={t('ourTeam.fields.descriptionAr')}>
              {row.description.ar || t('common.noValue')}
            </DetailField>
          </div>
          <div className="sm:col-span-2">
            <DetailField label={t('ourTeam.fields.descriptionEn')}>
              {row.description.en || t('common.noValue')}
            </DetailField>
          </div>
          {row.socialMediaLinks.length > 0 && (
            <div className="sm:col-span-2">
              <DetailField label={t('ourTeam.fields.socialLinks')}>
                <div className="mt-1 flex flex-wrap gap-2">
                  {row.socialMediaLinks.map((link) => (
                    <a
                      key={`${link.platformName}-${link.url}`}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-border bg-subtle px-3 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                    >
                      {link.platformName}
                    </a>
                  ))}
                </div>
              </DetailField>
            </div>
          )}
          {row.image && (
            <div className="sm:col-span-2">
              <DetailField label={t('ourTeam.fields.image')}>
                <img
                  src={row.image}
                  alt={ourTeamLocalizedText(row.title, i18n.language)}
                  className="mt-1 max-h-48 rounded-xl border border-border object-contain"
                />
              </DetailField>
            </div>
          )}
        </dl>
      ) : null}
    </Modal>
  );
}
