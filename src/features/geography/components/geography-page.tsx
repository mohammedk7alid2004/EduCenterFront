import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePermission } from '@/shared/hooks';
import { useListControls } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import { GeographyTable } from './geography-table';
import { GeographyFormModal } from './geography-form-modal';
import { ViewGeographyModal } from './view-geography-modal';
import { useGeoList } from '../queries';
import type { GeoEntityConfig } from '../config';
import type { GeoRow } from '../types';

export function GeographyPage({ config }: { config: GeoEntityConfig }): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const can = usePermission();
  const query = useGeoList<GeoRow>(config, controls.filters);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<GeoRow | null>(null);
  const [viewing, setViewing] = useState<GeoRow | null>(null);

  const rows = query.data?.items ?? [];
  const canCreate = !config.permissions.create || can(config.permissions.create);

  return (
    <>
      <ManagementList
        title={t(`${config.i18n}.title`)}
        description={t(`${config.i18n}.description`)}
        createLabel={t(`${config.i18n}.create`)}
        controls={controls}
        canCreate={canCreate}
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
        <GeographyTable
          config={config}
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
        <GeographyFormModal
          config={config}
          item={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {viewing && (
        <ViewGeographyModal config={config} item={viewing} onClose={() => setViewing(null)} />
      )}
    </>
  );
}
