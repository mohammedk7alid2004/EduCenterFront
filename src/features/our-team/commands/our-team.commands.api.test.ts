import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  createOurTeam,
  deleteOurTeams,
  toggleOurTeamStatus,
  updateOurTeam,
} from './our-team.commands.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('our-team command API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('creates a team member with multipart form data and social links', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { isSuccess: true, data: 'ot-1' } });
    const image = new File(['img'], 'avatar.png', { type: 'image/png' });

    await createOurTeam({
      titleAr: 'د. أحمد',
      titleEn: 'Dr. Ahmed',
      descriptionAr: 'مدرس فيزياء',
      descriptionEn: 'Physics Instructor',
      careerFieldId: 'cf-1',
      image,
      socialMediaLinks: [{ platformName: 'LinkedIn', url: 'https://linkedin.com/in/ahmed' }],
    });

    const [url, body, config] = vi.mocked(apiClient.post).mock.calls[0]!;
    expect(url).toContain('/OurTeams/Create');
    expect(body).toBeInstanceOf(FormData);
    expect((body as FormData).get('TitleEn')).toBe('Dr. Ahmed');
    expect((body as FormData).get('SocialMediaLinks[0].PlatformName')).toBe('LinkedIn');
    expect((body as FormData).get('Image')).toBe(image);
    expect(config).toMatchObject({ headers: { 'Content-Type': 'multipart/form-data' } });
  });

  it('updates, toggles status, and bulk-deletes team members', async () => {
    vi.mocked(apiClient.put).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.patch).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });

    await updateOurTeam('ot-1', {
      titleAr: 'د. أحمد',
      titleEn: 'Dr. Ahmed',
      descriptionAr: 'وصف',
      descriptionEn: 'Bio',
      careerFieldId: 'cf-1',
      image: null,
      socialMediaLinks: [],
    });
    expect((vi.mocked(apiClient.put).mock.calls[0]![1] as FormData).get('Id')).toBe('ot-1');

    await toggleOurTeamStatus('ot-1');
    expect(vi.mocked(apiClient.patch)).toHaveBeenCalledWith(
      expect.stringContaining('/OurTeams/ToggleStatus/ot-1'),
      null,
      { signal: undefined },
    );

    await deleteOurTeams(['ot-1']);
    expect(vi.mocked(apiClient.delete)).toHaveBeenCalledWith(
      expect.stringContaining('/OurTeams/Delete'),
      { data: { ids: ['ot-1'] }, signal: undefined },
    );
  });
});
