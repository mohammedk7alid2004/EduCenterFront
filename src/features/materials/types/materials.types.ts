import type { ListFilters } from '@/shared/types';

export type MaterialFileKind = 'image' | 'pdf' | 'video';

export interface MaterialLocalizedDto {
  ar: string;
  en: string;
}

export interface MaterialDto {
  id: string;
  name: string;
  groupId: string | null;
  groupName: string | null;
  levelId: string;
  levelName: MaterialLocalizedDto | null;
  gradeId: string;
  gradeName: MaterialLocalizedDto | null;
  subjectId: string | null;
  subjectName: MaterialLocalizedDto | null;
  teacherId: string | null;
  teacherName: string | null;
  fileUrl: string;
  fileName: string;
  contentType: string;
  fileType: number | string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedBy: string | null;
  updatedAt: string | null;
}

export interface MaterialsFilters extends ListFilters {
  groupId?: string;
  levelId?: string;
  gradeId?: string;
  subjectId?: string;
  teacherId?: string;
  fileType?: number;
}

export interface MaterialValues {
  name: string;
  groupId: string;
  levelId: string;
  gradeId: string;
  isActive: boolean;
  file: File | null;
}

export interface MaterialSelectOption {
  id: string;
  name: MaterialLocalizedDto;
}

export interface MaterialGroupOption {
  id: string;
  name: string;
  levelId?: string | null;
  gradeId?: string | null;
}

export interface MaterialTeacherOption {
  id: string;
  name: string;
}
