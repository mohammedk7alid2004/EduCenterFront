import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  createBanner,
  deleteBanners,
  toggleBannerStatus,
  updateBanner,
} from './banners.commands.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('banners command API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a banner with multipart form data', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { isSuccess: true, data: 'b-1' } });
    const file = new File(['img-bytes'], 'hero.png', { type: 'image/png' });

    await createBanner({
      redirectLink: 'https://example.com',
      startDate: '2026-10-25',
      endDate: '2026-10-30',
      isActive: true,
      file,
    });

    const [url, body, config] = vi.mocked(apiClient.post).mock.calls[0]!;
    expect(url).toContain('/Banners/Create');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('RedirectLink')).toBe('https://example.com');
    expect((body as FormData).get('StartDate')).toBe('2026-10-25');
    expect((body as FormData).get('EndDate')).toBe('2026-10-30');
    expect((body as FormData).get('File')).toBe(file);
    expect(config).toMatchObject({ headers: { 'Content-Type': 'multipart/form-data' } });
  });

  it('updates, toggles status, and bulk-deletes banners', async () => {
    vi.mocked(apiClient.put).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });

    await updateBanner('b-1', {
      redirectLink: '',
      startDate: '2026-10-25',
      endDate: '2026-11-01',
      isActive: false,
      file: null,
    });
    expect((vi.mocked(apiClient.put).mock.calls[0]![1] as FormData).get('Id')).toBe('b-1');

    await toggleBannerStatus('b-1');
    expect(vi.mocked(apiClient.patch)).toHaveBeenCalledWith(
      expect.stringContaining('/Banners/ToggleStatus/b-1'),
      null,
      { signal: undefined },
    );

    await deleteBanners(['b-1', 'b-2']);
    expect(vi.mocked(apiClient.delete)).toHaveBeenCalledWith(
      expect.stringContaining('/Banners/Delete'),
      { data: { ids: ['b-1', 'b-2'] }, signal: undefined },
    );
  });
});
