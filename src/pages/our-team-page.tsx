import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import {
  ImportOurTeamModal,
  OurTeamExcelMenu,
  OurTeamFormModal,
  OurTeamTable,
  ViewOurTeamModal,
  useOurTeams,
} from '@/features/our-team';
import type { OurTeamDto } from '@/features/our-team';

export function OurTeamPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const can = usePermission();
  const query = useOurTeams(controls.filters);

  const [editing, setEditing] = useState<OurTeamDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [viewing, setViewing] = useState<OurTeamDto | null>(null);

  return (
    <>
      <ManagementList
        title={t('ourTeam.title')}
        description={t('ourTeam.description')}
        createLabel={t('ourTeam.create')}
        controls={controls}
        canCreate={can(PERMISSIONS.ourTeam.create)}
        totalCount={query.data?.totalCount ?? 0}
        totalPages={Math.max(1, query.data?.totalPages ?? 1)}
        loading={query.isPending}
        fetching={query.isFetching}
        error={query.error}
        onRetry={() => void query.refetch()}
        onCreate={() => {
          setEditing(null);
          setFormOpen(true);
        }}
        searchActions={
          <OurTeamExcelMenu filters={controls.filters} onImport={() => setImportOpen(true)} />
        }
      >
        <OurTeamTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(member) => {
            setEditing(member);
            setFormOpen(true);
          }}
        />
      </ManagementList>
      {formOpen && <OurTeamFormModal member={editing} onClose={() => setFormOpen(false)} />}
      {importOpen && <ImportOurTeamModal onClose={() => setImportOpen(false)} />}
      {viewing && <ViewOurTeamModal id={viewing.id} onClose={() => setViewing(null)} />}
    </>
  );
}
