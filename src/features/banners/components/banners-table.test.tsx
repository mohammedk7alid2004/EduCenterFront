import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BANNER_FILE_TYPE } from '../constants';
import type { BannerDto } from '../types';
import { BannersTable } from './banners-table';

vi.mock('react-i18next', async () => ({
  ...(await vi.importActual<typeof import('react-i18next')>('react-i18next')),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('@/shared/hooks', () => ({
  useOnline: () => true,
  usePermission: () => () => true,
}));

vi.mock('../commands', () => ({
  useDeleteBanners: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useToggleBannerStatus: () => ({ mutate: vi.fn(), isPending: false }),
}));

function makeBanner(
  id: string,
  fileType: number,
  fileName: string,
  contentType: string,
): BannerDto {
  return {
    id,
    redirectLink: 'https://educenter.test/promo',
    startDate: '2026-10-25',
    endDate: '2026-10-30',
    fileUrl: `https://cdn.test/banners/${fileName}`,
    fileName,
    contentType,
    fileType,
    isActive: true,
    createdBy: 'Admin',
    createdAt: '2026-11-30T00:00:00Z',
    updatedBy: null,
    updatedAt: null,
  };
}

describe('BannersTable', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders formatted dates and invokes file preview on thumbnail click', () => {
    const onPreviewFile = vi.fn();
    const row = makeBanner('1', BANNER_FILE_TYPE.image, 'hero.png', 'image/png');

    render(
      <BannersTable rows={[row]} onView={vi.fn()} onEdit={vi.fn()} onPreviewFile={onPreviewFile} />,
    );

    expect(screen.getByText('25/10/2026')).toBeTruthy();
    expect(screen.getByText('30/10/2026')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'banners.fileActions.preview' }));
    expect(onPreviewFile).toHaveBeenCalledWith(row);
  });
});
