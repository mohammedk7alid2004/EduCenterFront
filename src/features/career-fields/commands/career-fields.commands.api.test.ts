import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  createCareerField,
  deleteCareerFields,
  toggleCareerFieldStatus,
  updateCareerField,
} from './career-fields.commands.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('career-fields command API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a career field and mirrors single-language input across locales', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { isSuccess: true, data: 'cf-1' } });

    await createCareerField({ nameAr: '', nameEn: '  Physics  ' });

    expect(apiClient.post).toHaveBeenCalledWith(
      expect.stringContaining('/CareerFields/Create'),
      { nameAr: 'Physics', nameEn: 'Physics' },
      { signal: undefined },
    );
  });

  it('updates, toggles status, and deletes career fields', async () => {
    vi.mocked(apiClient.put).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });

    await updateCareerField('cf-1', { nameAr: 'فيزياء', nameEn: '' });
    expect(apiClient.put).toHaveBeenCalledWith(
      expect.stringContaining('/CareerFields/Update'),
      { id: 'cf-1', nameAr: 'فيزياء', nameEn: 'فيزياء' },
      { signal: undefined },
    );

    await toggleCareerFieldStatus('cf-1');
    expect(apiClient.patch).toHaveBeenCalledWith(
      expect.stringContaining('/CareerFields/ToggleStatus/cf-1'),
      null,
      { signal: undefined },
    );

    await deleteCareerFields(['cf-1']);
    expect(apiClient.delete).toHaveBeenCalledWith(expect.stringContaining('/CareerFields/Delete'), {
      data: { ids: ['cf-1'] },
      signal: undefined,
    });
  });
});
