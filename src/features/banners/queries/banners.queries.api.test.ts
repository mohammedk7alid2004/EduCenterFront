import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import { BANNER_FILE_TYPE } from '../constants';
import { fetchBanners } from './banners.queries.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: { get: vi.fn() },
}));

describe('banners query API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches paginated banners with date range and file type filters', async () => {
    const data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1 };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data } });
    const controller = new AbortController();

    expect(
      await fetchBanners(
        {
          name: 'promo',
          startDateFrom: '2026-10-01',
          endDateTo: '2026-10-31',
          fileType: BANNER_FILE_TYPE.image,
          isActive: true,
          pageNumber: 1,
          pageSize: 10,
        },
        controller.signal,
      ),
    ).toEqual(data);

    expect(apiClient.get).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
      params: {
        Search: 'promo',
        PageNumber: 1,
        PageSize: 10,
        IsActive: true,
        StartDateFrom: '2026-10-01',
        EndDateTo: '2026-10-31',
        FileType: BANNER_FILE_TYPE.image,
      },
    });
  });
});
