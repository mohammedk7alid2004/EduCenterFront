import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { LIST_PARAMS } from '@/shared/constants';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { ManagementList } from '@/shared/components';
import {
  BANNER_FILE_TYPE,
  BANNER_FILTER_PARAMS,
  BannerFilters,
  BannerFormModal,
  BannerPreviewModal,
  BannersTable,
  ViewBannerModal,
  useBanners,
} from '@/features/banners';
import type { BannerDto } from '@/features/banners';

export function BannersPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const [params, setParams] = useSearchParams();
  const can = usePermission();

  const startDateFrom = params.get(BANNER_FILTER_PARAMS.startDateFrom) ?? '';
  const endDateTo = params.get(BANNER_FILTER_PARAMS.endDateTo) ?? '';
  const fileType =
    Object.values(BANNER_FILE_TYPE)
      .map(String)
      .find((value) => value === params.get(BANNER_FILTER_PARAMS.fileType)) ?? '';

  const filters = {
    ...controls.filters,
    startDateFrom: startDateFrom || undefined,
    endDateTo: endDateTo || undefined,
    fileType: fileType ? Number(fileType) : undefined,
  };

  const query = useBanners(filters);
  const [editing, setEditing] = useState<BannerDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState<BannerDto | null>(null);
  const [previewing, setPreviewing] = useState<BannerDto | null>(null);

  function changeFilter(key: keyof typeof BANNER_FILTER_PARAMS, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(BANNER_FILTER_PARAMS[key], value);
      else next.delete(BANNER_FILTER_PARAMS[key]);
      next.delete(LIST_PARAMS.page);
      return next;
    });
  }

  return (
    <>
      <ManagementList
        title={t('banners.title')}
        description={t('banners.description')}
        createLabel={t('banners.create')}
        controls={controls}
        canCreate={can(PERMISSIONS.banners.create)}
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
          <BannerFilters
            startDateFrom={startDateFrom}
            endDateTo={endDateTo}
            fileType={fileType}
            onChange={changeFilter}
            onClear={() =>
              setParams((current) => {
                const next = new URLSearchParams(current);
                for (const key of Object.values(BANNER_FILTER_PARAMS)) next.delete(key);
                next.delete(LIST_PARAMS.page);
                return next;
              })
            }
          />
        }
      >
        <BannersTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(banner) => {
            setEditing(banner);
            setFormOpen(true);
          }}
          onPreviewFile={setPreviewing}
        />
      </ManagementList>
      {formOpen && <BannerFormModal banner={editing} onClose={() => setFormOpen(false)} />}
      {viewing && (
        <ViewBannerModal
          id={viewing.id}
          onClose={() => setViewing(null)}
          onPreviewFile={(banner) => {
            setViewing(null);
            setPreviewing(banner);
          }}
        />
      )}
      {previewing && <BannerPreviewModal banner={previewing} onClose={() => setPreviewing(null)} />}
    </>
  );
}
