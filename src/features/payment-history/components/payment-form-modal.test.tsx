import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/app/config';
import { fetchPaymentGroups } from '../queries/payment-history.queries.api';
import { changePaymentStatus } from '../commands/payment-history.commands.api';
import { PaymentFormModal } from './payment-form-modal';

vi.mock('../queries/payment-history.queries.api', () => ({
  fetchPaymentHistories: vi.fn().mockResolvedValue({ items: [], totalCount: 0, totalPages: 0 }),
  fetchPaymentHistory: vi.fn().mockResolvedValue(null),
  fetchPaymentContext: vi.fn().mockResolvedValue({
    studentId: 's1',
    groupId: 'gr1',
    levelId: 'l1',
    gradeId: 'g1',
    feeType: 1,
    basicPrice: 200,
    paidAmount: 0,
    status: 1,
  }),
  fetchPaymentStudents: vi.fn().mockResolvedValue([{ id: 's1', name: 'Student One' }]),
  fetchPaymentGroups: vi.fn().mockResolvedValue([]),
  fetchPaymentLevels: vi
    .fn()
    .mockResolvedValue([{ id: 'l1', name: { AR: 'المستوى الأول', EN: 'Level One' } }]),
  fetchPaymentGrades: vi
    .fn()
    .mockResolvedValue([{ id: 'g1', name: { AR: 'الصف الأول', EN: 'Grade One' } }]),
  fetchPaymentSubjects: vi.fn().mockResolvedValue([]),
  fetchPaymentTeachers: vi.fn().mockResolvedValue([]),
}));
vi.mock('../commands/payment-history.commands.api', () => ({
  payFees: vi.fn().mockResolvedValue('new-id'),
  changePaymentStatus: vi.fn().mockResolvedValue('updated-id'),
  deletePaymentHistories: vi.fn().mockResolvedValue(undefined),
}));

function renderModal() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PaymentFormModal mode="payFees" record={null} onClose={() => undefined} />
    </QueryClientProvider>,
  );
}

const field = (id: string) => document.getElementById(id) as HTMLSelectElement;
const studentField = () => field('payment-student');
const groupField = () => field('payment-group');
const levelField = () => field('payment-level');
const gradeField = () => field('payment-grade');
const submit = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;

describe('pay fees form groups and education', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    vi.mocked(fetchPaymentGroups).mockReset();
  });

  it("asks for the chosen student's own groups and fills level and grade read-only", async () => {
    vi.mocked(fetchPaymentGroups).mockResolvedValue([
      { id: 'gr1', name: 'Group A', levelId: 'l1', gradeId: 'g1' },
    ]);
    const user = userEvent.setup();
    renderModal();

    await waitFor(() => expect(studentField().options.length).toBeGreaterThan(1));
    await user.selectOptions(studentField(), 's1');

    await waitFor(() => expect(fetchPaymentGroups).toHaveBeenCalledWith('s1', expect.anything()));
    await waitFor(() => expect(groupField().options.length).toBeGreaterThan(1));
    expect(Array.from(groupField().options).map((option) => option.textContent)).toEqual([
      expect.stringContaining('Select'),
      'Group A',
    ]);

    await user.selectOptions(groupField(), 'gr1');

    await waitFor(() => expect(levelField().value).toBe('l1'));
    await waitFor(() => expect(gradeField().value).toBe('g1'));
    expect(levelField().disabled).toBe(true);
    expect(gradeField().disabled).toBe(true);
    expect(levelField().selectedOptions[0].textContent).toBe('Level One');
    expect(gradeField().selectedOptions[0].textContent).toBe('Grade One');
    expect(submit().disabled).toBe(false);
  });

  it('says the student has no groups and blocks the payment', async () => {
    vi.mocked(fetchPaymentGroups).mockResolvedValue([]);
    const user = userEvent.setup();
    renderModal();

    await waitFor(() => expect(studentField().options.length).toBeGreaterThan(1));
    await user.selectOptions(studentField(), 's1');

    await waitFor(() =>
      expect(screen.getByText(/not enrolled in any group yet/i)).toBeInTheDocument(),
    );
    expect(groupField().disabled).toBe(true);
    expect(submit().disabled).toBe(true);
  });
});

function renderStatusModal(record: Parameters<typeof PaymentFormModal>[0]['record']) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PaymentFormModal mode="changeStatus" record={record} onClose={() => undefined} />
    </QueryClientProvider>,
  );
}

const fullPaymentRecord = {
  id: 'p1',
  code: 'PAY-1',
  studentId: 's1',
  studentName: 'Student One',
  teacherId: 't1',
  teacherName: 'Teacher One',
  groupId: 'gr1',
  groupName: 'Group A',
  startTime: '2026-12-01T10:00:00',
  endTime: '2026-12-01T12:00:00',
  levelId: 'l1',
  gradeId: 'g1',
  subjectId: 'sub1',
  basicPrice: 200,
  paidAmount: 120,
  feeType: 1 as const,
  status: 1 as const,
  isActive: true,
  createdBy: 'admin',
  createdAt: '2026-12-01T09:00:00',
};

const numberInputs = () =>
  Array.from(document.querySelectorAll('input[type="number"]')) as HTMLInputElement[];
const paidField = () => numberInputs()[1];

describe('change payment status paid amount', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    vi.mocked(changePaymentStatus).mockClear();
  });

  it('fills the paid amount from the base price and disables it for a full payment', async () => {
    const user = userEvent.setup();
    renderStatusModal(fullPaymentRecord);

    await waitFor(() => expect(paidField().value).toBe('200'));
    expect(paidField().disabled).toBe(true);

    await user.click(submit());

    await waitFor(() => expect(changePaymentStatus).toHaveBeenCalled());
    expect(vi.mocked(changePaymentStatus).mock.calls[0]![0]).toMatchObject({
      id: 'p1',
      basicPrice: 200,
      paidAmount: 200,
      feeType: 1,
    });
  });
});

describe('change payment status partial payment', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });

  it('keeps the paid amount editable and untouched for an exemption with a partial payment', async () => {
    renderStatusModal({ ...fullPaymentRecord, feeType: 2, paidAmount: 120, exemptionBearer: 1 });

    await waitFor(() => expect(paidField().value).toBe('120'));
    expect(paidField().disabled).toBe(false);
  });
});
