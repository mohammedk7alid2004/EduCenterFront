import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { LIST_PARAMS } from '@/shared/constants';
import { PERMISSIONS } from '@/app/config';
import { useListControls, usePermission } from '@/shared/hooks';
import { Icon, ManagementList } from '@/shared/components';
import {
  EXPENSES_FILTER_PARAMS,
  GroupPricingFilters,
  GroupPricingFormModal,
  GroupPricingTable,
  PRICING_TYPE,
  ViewGroupPricingModal,
  useGroupPricings,
  type GroupPricingDto,
} from '@/features/group-pricing';

export function ExpensesPage(): JSX.Element {
  const { t } = useTranslation();
  const controls = useListControls();
  const [params, setParams] = useSearchParams();
  const can = usePermission();

  const group = params.get(EXPENSES_FILTER_PARAMS.group) ?? '';
  const pricingType = params.get(EXPENSES_FILTER_PARAMS.pricingType) ?? '';

  const query = useGroupPricings({
    ...controls.filters,
    groupId: group || undefined,
    pricingType: pricingType ? Number(pricingType) : undefined,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GroupPricingDto | null>(null);
  const [viewing, setViewing] = useState<GroupPricingDto | null>(null);

  function setFilter(key: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      next.delete(LIST_PARAMS.page);
      return next;
    });
  }

  function clearFilters() {
    setParams((current) => {
      const next = new URLSearchParams(current);
      for (const key of Object.values(EXPENSES_FILTER_PARAMS)) next.delete(key);
      next.delete(LIST_PARAMS.page);
      return next;
    });
  }

  return (
    <>
      <ManagementList
        title={t('expenses.title')}
        description={t('expenses.description')}
        createLabel={t('expenses.addPricing')}
        controls={controls}
        statusFilter={false}
        canCreate={can(PERMISSIONS.groupPricing.create)}
        totalCount={query.data?.totalCount ?? 0}
        totalPages={Math.max(1, query.data?.totalPages ?? 1)}
        loading={query.isPending}
        fetching={query.isFetching}
        error={query.error}
        filterActive={Boolean(group || pricingType)}
        onRetry={() => void query.refetch()}
        onCreate={() => {
          setEditing(null);
          setModalOpen(true);
        }}
        headerActions={
          <div className="relative">
            <select
              value={pricingType}
              onChange={(event) =>
                setFilter(EXPENSES_FILTER_PARAMS.pricingType, event.target.value)
              }
              aria-label={t('expenses.fields.pricingType')}
              className={`h-[43px] appearance-none rounded-[10px] border bg-card ps-4 pe-10 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 ${pricingType ? 'border-primary text-foreground' : 'border-muted text-muted'}`}
            >
              <option value="">{t('expenses.fields.pricingType')}</option>
              <option value={String(PRICING_TYPE.monthly)}>
                {t('expenses.pricingTypes.monthly')}
              </option>
              <option value={String(PRICING_TYPE.perGroup)}>
                {t('expenses.pricingTypes.perGroup')}
              </option>
            </select>
            <Icon
              name="chevronDown"
              className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-primary"
            />
          </div>
        }
        filterContent={
          <GroupPricingFilters
            groupId={group}
            pricingType={pricingType}
            onGroupChange={(value) => setFilter(EXPENSES_FILTER_PARAMS.group, value)}
            onPricingTypeChange={(value) => setFilter(EXPENSES_FILTER_PARAMS.pricingType, value)}
            onClear={clearFilters}
          />
        }
      >
        <GroupPricingTable
          rows={query.data?.items ?? []}
          startIndex={(controls.page - 1) * controls.pageSize}
          onView={setViewing}
          onEdit={(row) => {
            setEditing(row);
            setModalOpen(true);
          }}
        />
      </ManagementList>

      {modalOpen && (
        <GroupPricingFormModal
          record={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      )}

      {viewing && <ViewGroupPricingModal id={viewing.id} onClose={() => setViewing(null)} />}
    </>
  );
}
