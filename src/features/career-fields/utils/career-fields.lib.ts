import type { CareerFieldLocalizedDto } from '../types';

export function careerFieldLocalizedName(
  localized: CareerFieldLocalizedDto | null | undefined,
  language: string,
): string {
  if (!localized) return '';
  return language.startsWith('ar')
    ? localized.ar || localized.en || ''
    : localized.en || localized.ar || '';
}
