import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  fetchPaymentContext,
  fetchPaymentGroups,
  fetchPaymentHistories,
  fetchPaymentHistory,
} from './payment-history.queries.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: { get: vi.fn() },
}));

describe('payment-history query API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('fetches paginated payment histories with search, exemption, and status filters', async () => {
    const data = { items: [], totalCount: 0, totalPages: 0, pageNumber: 1 };
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data } });
    const controller = new AbortController();

    expect(
      await fetchPaymentHistories(
        {
          name: 'Mahmoud',
          onlyExempted: true,
          feeType: 3,
          pageNumber: 1,
          pageSize: 10,
        },
        controller.signal,
      ),
    ).toEqual(data);

    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/GetAll'),
      {
        signal: controller.signal,
        params: {
          Search: 'Mahmoud',
          PageNumber: 1,
          PageSize: 10,
          IsActive: undefined,
          StudentId: undefined,
          GroupId: undefined,
          LevelId: undefined,
          GradeId: undefined,
          SubjectId: undefined,
          TeacherId: undefined,
          FeeType: 3,
          Status: undefined,
          OnlyExempted: true,
        },
      },
    );
  });

  it('fetches payment detail and student-group payment context', async () => {
    const detail = { id: 'ph-1', code: '#1001', basicPrice: 200, paidAmount: 140 };
    const ctx = { studentId: 'st-1', groupId: 'gr-1', basicPrice: 200, paidAmount: 0, feeType: 1 };
    vi.mocked(apiClient.get)
      .mockResolvedValueOnce({ data: { isSuccess: true, data: detail } })
      .mockResolvedValueOnce({ data: { isSuccess: true, data: ctx } });

    expect(await fetchPaymentHistory('ph-1')).toEqual(detail);
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/GetById/ph-1'),
      { signal: undefined },
    );

    expect(await fetchPaymentContext('st-1', 'gr-1')).toEqual(ctx);
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/Context'),
      { signal: undefined, params: { studentId: 'st-1', groupId: 'gr-1' } },
    );
  });

  it('asks the group select menu for one student only when a student is given', async () => {
    const groups = [{ id: 'gr-1', name: 'Group A', levelId: 'lv-1', gradeId: 'gd-1' }];
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data: groups } });

    expect(await fetchPaymentGroups('st-1')).toEqual(groups);
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('/select-menu/GetGroups'), {
      signal: undefined,
      params: { studentId: 'st-1' },
    });

    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { isSuccess: true, data: groups } });
    await fetchPaymentGroups();
    expect(apiClient.get).toHaveBeenLastCalledWith(
      expect.stringContaining('/select-menu/GetGroups'),
      { signal: undefined, params: undefined },
    );
  });
});
