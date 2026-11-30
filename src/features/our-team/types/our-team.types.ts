import type { AuditFields, ListFilters } from '@/shared/types';

export interface OurTeamLocalizedDto {
  ar: string | null;
  en: string | null;
}

export interface OurTeamSocialLinkDto {
  platformName: string;
  url: string;
}

export interface OurTeamDto extends AuditFields {
  id: string;
  title: OurTeamLocalizedDto;
  description: OurTeamLocalizedDto;
  image: string;
  careerFieldId: string;
  careerField: OurTeamLocalizedDto | null;
  socialMediaLinks: OurTeamSocialLinkDto[];
  isActive: boolean;
}

export type OurTeamFilters = ListFilters;

export interface OurTeamSocialLinkInput {
  platformName: string;
  url: string;
}

export interface OurTeamValues {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  careerFieldId: string;
  image: File | null;
  socialMediaLinks: OurTeamSocialLinkInput[];
}

export interface CareerFieldOption {
  id: string;
  name: OurTeamLocalizedDto;
}
