import { GEO_CONFIG, GeographyPage } from '@/features/geography';

export function CountriesPage(): JSX.Element {
  return <GeographyPage config={GEO_CONFIG.countries} />;
}
