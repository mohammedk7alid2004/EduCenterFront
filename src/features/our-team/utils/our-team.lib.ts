import { OUR_TEAM_VALIDATION } from '../constants';
import type { OurTeamLocalizedDto, OurTeamValues } from '../types';

export function ourTeamLocalizedText(
  localized: OurTeamLocalizedDto | null | undefined,
  language: string,
): string {
  if (!localized) return '';
  return language.startsWith('ar')
    ? localized.ar || localized.en || ''
    : localized.en || localized.ar || '';
}

export function isValidOurTeamImageType(file: File): boolean {
  const mime = file.type.toLowerCase();
  if ((OUR_TEAM_VALIDATION.imageMimes as readonly string[]).includes(mime)) return true;
  const dot = file.name.lastIndexOf('.');
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : '';
  return !mime && (OUR_TEAM_VALIDATION.imageExtensions as readonly string[]).includes(ext);
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ourTeamFormData(values: OurTeamValues, id?: string): FormData {
  const fd = new FormData();
  if (id) fd.append('Id', id);
  const resolvedTitle = values.titleAr.trim() || values.titleEn.trim();
  const resolvedDesc = values.descriptionAr.trim() || values.descriptionEn.trim();
  fd.append('TitleAr', values.titleAr.trim() || resolvedTitle);
  fd.append('TitleEn', values.titleEn.trim() || resolvedTitle);
  fd.append('DescriptionAr', values.descriptionAr.trim() || resolvedDesc);
  fd.append('DescriptionEn', values.descriptionEn.trim() || resolvedDesc);
  fd.append('CareerFieldId', values.careerFieldId);
  if (values.image) fd.append('Image', values.image);

  if (!id) {
    values.socialMediaLinks
      .filter((link) => link.platformName.trim() || link.url.trim())
      .forEach((link, idx) => {
        fd.append(`SocialMediaLinks[${idx}].PlatformName`, link.platformName.trim());
        fd.append(`SocialMediaLinks[${idx}].Url`, link.url.trim());
      });
  }

  return fd;
}
