import type { ListFilters } from '@/shared/types';

export interface PaymentLocalizedText {
  ar?: string | null;
  en?: string | null;
  AR?: string | null;
  EN?: string | null;
}

export type FeeTypeValue = 1 | 2;
export type ExemptionBearerValue = 1 | 2 | 3;
export type PaymentStatusValue = 1 | 2 | 3 | 4 | 5;

export interface PaymentHistoryDto {
  id: string;
  code: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherName: string;
  groupId: string;
  groupName: string;
  startTime: string;
  endTime: string;
  levelId: string;
  levelName?: PaymentLocalizedText | null;
  gradeId: string;
  gradeName?: PaymentLocalizedText | null;
  subjectId: string;
  subjectName?: PaymentLocalizedText | null;
  basicPrice: number;
  paidAmount: number;
  feeType: FeeTypeValue;
  exemptionBearer?: ExemptionBearerValue | null;
  exemptionAmount?: number;
  status: PaymentStatusValue;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy?: string | null;
  updatedAt?: string | null;
}

export interface PaymentContextDto {
  paymentHistoryId?: string | null;
  studentId: string;
  groupId: string;
  levelId?: string | null;
  gradeId?: string | null;
  feeType: FeeTypeValue;
  exemptionBearer?: ExemptionBearerValue | null;
  basicPrice: number;
  paidAmount: number;
  status: PaymentStatusValue;
}

export interface PaymentHistoriesFilters extends ListFilters {
  studentId?: string;
  groupId?: string;
  levelId?: string;
  gradeId?: string;
  subjectId?: string;
  teacherId?: string;
  feeType?: number;
  status?: number;
  onlyExempted?: boolean;
}

export interface PayFeesPayload {
  id?: string;
  studentId: string;
  groupId: string;
  levelId: string;
  gradeId: string;
  basicPrice: number;
  paidAmount: number;
  feeType?: FeeTypeValue;
  exemptionBearer?: ExemptionBearerValue | null;
}

export interface ChangePaymentStatusPayload {
  id?: string;
  studentId: string;
  groupId: string;
  levelId: string;
  gradeId: string;
  feeType: FeeTypeValue;
  exemptionBearer?: ExemptionBearerValue | null;
  basicPrice: number;
  paidAmount: number;
  isLate?: boolean;
}

export interface PaymentStudentOption {
  id: string;
  name: string;
  phoneNumber?: string | null;
}

export interface PaymentGroupOption {
  id: string;
  name: string;
  levelId?: string | null;
  gradeId?: string | null;
}

export interface PaymentSelectOption {
  id: string;
  name: PaymentLocalizedText;
}

export interface PaymentTeacherOption {
  id: string;
  name: string;
}
