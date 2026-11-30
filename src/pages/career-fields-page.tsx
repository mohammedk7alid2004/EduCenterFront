import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import {
  CareerFieldExcelMenu,
  CareerFieldFormModal,
  CareerFieldsTable,
  ImportCareerFieldModal,
  ViewCareerFieldModal,
  useCareerFieldsList,
} from '@/features/career-fields';
import type { CareerFieldDto } from '@/features/career-fields';

export function CareerFieldsPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const can = usePermission();
  const query = useCareerFieldsList(controls.filters);

  const [editing, setEditing] = useState<CareerFieldDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [viewing, setViewing] = useState<CareerFieldDto | null>(null);

  return (
    <>
      <ManagementList
        title={t('careerFields.title')}
        description={t('careerFields.description')}
        createLabel={t('careerFields.create')}
        controls={controls}
        canCreate={can(PERMISSIONS.careerFields.create)}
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
          <CareerFieldExcelMenu filters={controls.filters} onImport={() => setImportOpen(true)} />
        }
      >
        <CareerFieldsTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(field) => {
            setEditing(field);
            setFormOpen(true);
          }}
        />
      </ManagementList>
      {formOpen && (
        <CareerFieldFormModal careerField={editing} onClose={() => setFormOpen(false)} />
      )}
      {importOpen && <ImportCareerFieldModal onClose={() => setImportOpen(false)} />}
      {viewing && <ViewCareerFieldModal id={viewing.id} onClose={() => setViewing(null)} />}
    </>
  );
}
