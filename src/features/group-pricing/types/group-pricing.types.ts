export const PRICING_TYPE = {
  monthly: 1,
  perGroup: 2,
} as const;

export const EXPENSES_FILTER_PARAMS = {
  group: 'group',
  pricingType: 'pricingType',
} as const;

export type PricingTypeValue = (typeof PRICING_TYPE)[keyof typeof PRICING_TYPE];

export interface GroupPricingDto {
  id: string;
  code: string;
  groupId: string;
  groupName: string;
  days: number[];
  startTime: string;
  endTime: string;
  basicPrice: number;
  pricingType: PricingTypeValue;
  maxCapacity: number;
  isActive: boolean;
  createdAt: string;
}

export interface GroupPricingListFilters {
  name?: string;
  pageNumber: number;
  pageSize: number;
  groupId?: string;
  pricingType?: number;
  isActive?: boolean;
}

export interface GroupPricingGroupOption {
  id: string;
  name: string;
}

export interface GroupPricingPayload {
  id?: string;
  groupId: string;
  basicPrice: number;
  pricingType: PricingTypeValue;
}
