import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { LIST_PARAMS } from '@/shared/constants';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import {
  MATERIAL_FILE_TYPE,
  MATERIAL_FILTER_PARAMS,
  MaterialFilters,
  MaterialFormModal,
  MaterialPreviewModal,
  MaterialsTable,
  ViewMaterialModal,
  useMaterials,
} from '@/features/materials';
import type { MaterialDto } from '@/features/materials';

export function MaterialsPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const [params, setParams] = useSearchParams();
  const can = usePermission();

  const group = params.get(MATERIAL_FILTER_PARAMS.group) ?? '';
  const level = params.get(MATERIAL_FILTER_PARAMS.level) ?? '';
  const grade = level ? (params.get(MATERIAL_FILTER_PARAMS.grade) ?? '') : '';
  const subject = params.get(MATERIAL_FILTER_PARAMS.subject) ?? '';
  const teacher = params.get(MATERIAL_FILTER_PARAMS.teacher) ?? '';
  const fileType =
    Object.values(MATERIAL_FILE_TYPE)
      .map(String)
      .find((value) => value === params.get(MATERIAL_FILTER_PARAMS.fileType)) ?? '';

  const filters = {
    ...controls.filters,
    groupId: group || undefined,
    levelId: level || undefined,
    gradeId: grade || undefined,
    subjectId: subject || undefined,
    teacherId: teacher || undefined,
    fileType: fileType ? Number(fileType) : undefined,
  };

  const query = useMaterials(filters);
  const [editing, setEditing] = useState<MaterialDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState<MaterialDto | null>(null);
  const [previewing, setPreviewing] = useState<MaterialDto | null>(null);

  function changeFilter(key: keyof typeof MATERIAL_FILTER_PARAMS, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(MATERIAL_FILTER_PARAMS[key], value);
      else next.delete(MATERIAL_FILTER_PARAMS[key]);
      next.delete(LIST_PARAMS.page);
      if (key === 'level') next.delete(MATERIAL_FILTER_PARAMS.grade);
      if (key === 'subject') next.delete(MATERIAL_FILTER_PARAMS.teacher);
      return next;
    });
  }

  return (
    <>
      <ManagementList
        title={t('materials.title')}
        description={t('materials.description')}
        createLabel={t('materials.create')}
        controls={controls}
        canCreate={can(PERMISSIONS.materials.create)}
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
        filterContent={
          <MaterialFilters
            group={group}
            level={level}
            grade={grade}
            subject={subject}
            teacher={teacher}
            fileType={fileType}
            onChange={changeFilter}
            onClear={() =>
              setParams((current) => {
                const next = new URLSearchParams(current);
                for (const key of Object.values(MATERIAL_FILTER_PARAMS)) next.delete(key);
                next.delete(LIST_PARAMS.page);
                return next;
              })
            }
          />
        }
      >
        <MaterialsTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(material) => {
            setEditing(material);
            setFormOpen(true);
          }}
          onPreviewFile={setPreviewing}
        />
      </ManagementList>
      {formOpen && <MaterialFormModal material={editing} onClose={() => setFormOpen(false)} />}
      {viewing && (
        <ViewMaterialModal
          id={viewing.id}
          onClose={() => setViewing(null)}
          onPreviewFile={(material) => {
            setViewing(null);
            setPreviewing(material);
          }}
        />
      )}
      {previewing && (
        <MaterialPreviewModal material={previewing} onClose={() => setPreviewing(null)} />
      )}
    </>
  );
}
