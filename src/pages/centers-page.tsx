import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import {
  CenterFormModal,
  CentersTable,
  ViewCenterModal,
  useCenters,
  type CenterDto,
} from '@/features/centers';

export function CentersPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const can = usePermission();
  const query = useCenters(controls.filters);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CenterDto | null>(null);
  const [viewing, setViewing] = useState<CenterDto | null>(null);

  const rows = query.data?.items ?? [];

  return (
    <>
      <ManagementList
        title={t('centers.title')}
        description={t('centers.description')}
        createLabel={t('centers.create')}
        controls={controls}
        canCreate={can(PERMISSIONS.centers.create)}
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
      >
        <CentersTable
          rows={rows}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(row) => {
            setEditing(row);
            setFormOpen(true);
          }}
        />
      </ManagementList>

      {formOpen && (
        <CenterFormModal
          center={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {viewing && <ViewCenterModal center={viewing} onClose={() => setViewing(null)} />}
    </>
  );
}
