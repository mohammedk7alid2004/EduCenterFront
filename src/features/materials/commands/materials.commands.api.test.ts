import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  createMaterial,
  deleteMaterials,
  toggleMaterialStatus,
  updateMaterial,
} from './materials.commands.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('materials command API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a material with multipart form data', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { isSuccess: true, data: 'm-1' } });
    const file = new File(['pdf-bytes'], 'lesson.pdf', { type: 'application/pdf' });

    await createMaterial({
      name: 'Lesson 1',
      groupId: 'g-1',
      levelId: 'l-1',
      gradeId: 'gr-1',
      isActive: true,
      file,
    });

    const [url, body, config] = vi.mocked(apiClient.post).mock.calls[0]!;
    expect(url).toContain('/Materials/Create');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('Name')).toBe('Lesson 1');
    expect((body as FormData).get('File')).toBe(file);
    expect(config).toMatchObject({ headers: { 'Content-Type': 'multipart/form-data' } });
  });

  it('updates, toggles status, and bulk-deletes materials', async () => {
    vi.mocked(apiClient.put).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });

    await updateMaterial('m-1', {
      name: 'Updated',
      groupId: '',
      levelId: 'l-1',
      gradeId: 'gr-1',
      isActive: false,
      file: null,
    });
    expect((vi.mocked(apiClient.put).mock.calls[0]![1] as FormData).get('Id')).toBe('m-1');

    await toggleMaterialStatus('m-1');
    expect(vi.mocked(apiClient.patch)).toHaveBeenCalledWith(
      expect.stringContaining('/Materials/ToggleStatus/m-1'),
      null,
      { signal: undefined },
    );

    await deleteMaterials(['m-1', 'm-2']);
    expect(vi.mocked(apiClient.delete)).toHaveBeenCalledWith(
      expect.stringContaining('/Materials/Delete'),
      { data: { ids: ['m-1', 'm-2'] }, signal: undefined },
    );
  });
});
