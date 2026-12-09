import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api';
import {
  changePaymentStatus,
  deletePaymentHistories,
  payFees,
} from './payment-history.commands.api';

vi.mock('@/shared/api', async () => ({
  ...(await vi.importActual<typeof import('@/shared/api')>('@/shared/api')),
  apiClient: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('payment-history command API contract', () => {
  beforeEach(() => vi.clearAllMocks());

  it('records fees payment, updates payment status, and deletes records', async () => {
    vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { isSuccess: true, data: 'ph-1' } });
    vi.mocked(apiClient.put).mockResolvedValueOnce({ data: { isSuccess: true, data: 'ph-1' } });
    vi.mocked(apiClient.delete).mockResolvedValueOnce({ data: { isSuccess: true, data: true } });

    const payPayload = {
      studentId: 'st-1',
      groupId: 'gr-1',
      levelId: 'lv-1',
      gradeId: 'gd-1',
      basicPrice: 200,
      paidAmount: 140,
      feeType: 2 as const,
      exemptionBearer: 1 as const,
    };
    expect(await payFees(payPayload)).toBe('ph-1');
    expect(apiClient.post).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/PayFees'),
      payPayload,
      { signal: undefined },
    );

    const statusPayload = {
      studentId: 'st-1',
      groupId: 'gr-1',
      levelId: 'lv-1',
      gradeId: 'gd-1',
      feeType: 2 as const,
      exemptionBearer: 2 as const,
      basicPrice: 200,
      paidAmount: 0,
    };
    expect(await changePaymentStatus(statusPayload)).toBe('ph-1');
    expect(apiClient.put).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/ChangeStatus'),
      statusPayload,
      { signal: undefined },
    );

    await deletePaymentHistories(['ph-1']);
    expect(apiClient.delete).toHaveBeenCalledWith(
      expect.stringContaining('/PaymentHistories/Delete'),
      { data: { ids: ['ph-1'] }, signal: undefined },
    );
  });
});
