import type { AuditFields, ListFilters } from '@/shared/types';
export interface LocalizedName {
  ar: string | null;
  en: string | null;
}
export interface AppointmentSlotValue {
  startTime: string;
  endTime: string;
}
export interface AppointmentSlot {
  id: string;
  slotIndex: number;
  startTime: string;
  endTime: string;
  studentsCount: number;
}
export interface AppointmentValues {
  groupName: string;
  subjectId: string;
  teacherId: string;
  classroomId: string;
  levelId: string;
  gradeId: string;
  startTime: string;
  endTime: string;
  days: number[];
  iteration: number;
  numberOfIterations: number;
  maxCapacity: number;
  notes: string;
  status: number;
  type: number;
  slots: AppointmentSlotValue[];
}
export interface AppointmentDto
  extends Omit<AppointmentValues, 'levelId' | 'gradeId'>, AuditFields {
  levelId: string | null;
  gradeId: string | null;
  level: string;
  grade: string;
  levelName: LocalizedName | null;
  gradeName: LocalizedName | null;
  id: string;
  subject: LocalizedName;
  classroom: LocalizedName;
  teacher: string;
  type: number;
  specialGroupId: string | null;
  slotIndex: number;
  slots: AppointmentSlot[];
  isActive: boolean;
}
export interface AppointmentFilters extends ListFilters {
  subjectId?: string;
  teacherId?: string;
  classroomId?: string;
}
export interface AppointmentOption {
  capacity?: number | null;
  id: string;
  name: LocalizedName;
}
export interface TeacherOption {
  id: string;
  name: string;
}
