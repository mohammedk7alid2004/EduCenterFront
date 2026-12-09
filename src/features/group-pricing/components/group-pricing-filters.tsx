import { useTranslation } from 'react-i18next';
import { Button, Icon, Select } from '@/shared/components';
import { useGroupPricingGroups } from '../queries';
import { PRICING_TYPE } from '../types';

export function GroupPricingFilters({
  groupId,
  pricingType,
  onGroupChange,
  onPricingTypeChange,
  onClear,
}: {
  groupId: string;
  pricingType: string;
  onGroupChange: (value: string) => void;
  onPricingTypeChange: (value: string) => void;
  onClear: () => void;
}): JSX.Element {
  const { t } = useTranslation();
  const groups = useGroupPricingGroups();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Select
        id="expenses-filter-group"
        label={t('expenses.fields.group')}
        value={groupId}
        onChange={(event) => onGroupChange(event.target.value)}
        options={(groups.data ?? []).map((group) => ({ id: group.id, name: group.name }))}
        placeholder={t('expenses.filters.allGroups')}
        disabled={groups.isLoading}
      />

      <Select
        id="expenses-filter-pricing-type"
        label={t('expenses.fields.pricingType')}
        value={pricingType}
        onChange={(event) => onPricingTypeChange(event.target.value)}
        options={[
          { id: String(PRICING_TYPE.monthly), name: t('expenses.pricingTypes.monthly') },
          { id: String(PRICING_TYPE.perGroup), name: t('expenses.pricingTypes.perGroup') },
        ]}
        placeholder={t('expenses.filters.allTypes')}
      />

      <div className="sm:col-span-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className="h-[43px] rounded-[10px] border border-muted bg-card font-normal text-foreground hover:border-primary/40 hover:text-primary"
        >
          <Icon name="close" className="size-4" />
          {t('common.clear')}
        </Button>
      </div>
    </div>
  );
}
