import type { ListFilters } from '@/shared/types';

export type BannerFileKind = 'image' | 'video';

export interface BannerDto {
  id: string;
  redirectLink: string | null;
  startDate: string;
  endDate: string;
  fileUrl: string;
  fileName: string;
  contentType: string;
  fileType: number | string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface BannersFilters extends ListFilters {
  startDateFrom?: string;
  endDateTo?: string;
  fileType?: number;
}

export interface BannerValues {
  redirectLink: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  file: File | null;
}
