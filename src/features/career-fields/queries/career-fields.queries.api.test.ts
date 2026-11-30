import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import { fetchCareerField, fetchCareerFieldsList } from './career-fields.queries.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: { get: vi.fn() },
}));

describe('career-fields query API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches paginated career fields with Name and status filters', async () => {
    const data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1 };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data } });
    const controller = new AbortController();

    expect(
      await fetchCareerFieldsList(
        { name: 'Science', isActive: true, pageNumber: 1, pageSize: 10 },
        controller.signal,
      ),
    ).toEqual(data);

    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('/CareerFields/GetAll'), {
      signal: controller.signal,
      params: {
        Name: 'Science',
        PageNumber: 1,
        PageSize: 10,
        IsActive: true,
      },
    });
  });

  it('fetches career field details by id', async () => {
    const detail = { id: 'cf-1', name: { ar: 'علوم', en: 'Science' }, isActive: true };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data: detail } });

    expect(await fetchCareerField('cf-1')).toEqual(detail);
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining('/CareerFields/ShowOneDetails/cf-1'),
      { signal: undefined },
    );
  });
});
