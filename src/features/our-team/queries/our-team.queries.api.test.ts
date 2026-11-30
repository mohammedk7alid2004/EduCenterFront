import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import { fetchOurTeams } from './our-team.queries.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: { get: vi.fn() },
}));

describe('our-team query API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches paginated team members with Name and status filters', async () => {
    const data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1 };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data } });
    const controller = new AbortController();

    expect(
      await fetchOurTeams(
        { name: 'Ahmed', isActive: true, pageNumber: 1, pageSize: 10 },
        controller.signal,
      ),
    ).toEqual(data);

    expect(apiClient.get).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
      params: {
        Name: 'Ahmed',
        PageNumber: 1,
        PageSize: 10,
        IsActive: true,
      },
    });
  });
});
