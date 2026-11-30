import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import { MATERIAL_FILE_TYPE } from '../constants';
import { fetchMaterials } from './materials.queries.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: { get: vi.fn() },
}));

describe('materials query API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches paginated materials with education, subject, teacher, and file type filters', async () => {
    const data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1 };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data } });
    const controller = new AbortController();

    expect(
      await fetchMaterials(
        {
          name: 'Algebra',
          groupId: 'g-1',
          levelId: 'l-1',
          gradeId: 'gr-1',
          subjectId: 's-1',
          teacherId: 't-1',
          fileType: MATERIAL_FILE_TYPE.pdf,
          pageNumber: 1,
          pageSize: 10,
        },
        controller.signal,
      ),
    ).toEqual(data);

    expect(apiClient.get).toHaveBeenCalledWith(expect.any(String), {
      signal: controller.signal,
      params: {
        Search: 'Algebra',
        PageNumber: 1,
        PageSize: 10,
        IsActive: undefined,
        GroupId: 'g-1',
        LevelId: 'l-1',
        GradeId: 'gr-1',
        SubjectId: 's-1',
        TeacherId: 't-1',
        FileType: MATERIAL_FILE_TYPE.pdf,
      },
    });
  });
});
