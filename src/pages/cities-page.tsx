import { GEO_CONFIG, GeographyPage } from '@/features/geography';

export function CitiesPage(): JSX.Element {
  return <GeographyPage config={GEO_CONFIG.cities} />;
}
