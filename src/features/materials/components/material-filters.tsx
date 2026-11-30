import { useTranslation } from 'react-i18next';
import { Button, ErrorState, Select } from '@/shared/components';
import { MATERIAL_FILE_TYPE } from '../constants';
import { materialLocalizedName } from '../utils';
import {
  useMaterialGrades,
  useMaterialGroups,
  useMaterialLevels,
  useMaterialSubjects,
  useMaterialTeachers,
} from '../queries';

export function MaterialFilters({
  group,
  level,
  grade,
  subject,
  teacher,
  fileType,
  onChange,
  onClear,
}: {
  group: string;
  level: string;
  grade: string;
  subject: string;
  teacher: string;
  fileType: string;
  onChange: (
    key: 'group' | 'level' | 'grade' | 'subject' | 'teacher' | 'fileType',
    value: string,
  ) => void;
  onClear: () => void;
}): JSX.Element {
  const { t, i18n } = useTranslation();
  const groups = useMaterialGroups();
  const levels = useMaterialLevels();
  const grades = useMaterialGrades(level || undefined);
  const subjects = useMaterialSubjects();
  const teachers = useMaterialTeachers(subject || undefined);

  const error =
    groups.error ??
    levels.error ??
    (level ? grades.error : null) ??
    subjects.error ??
    teachers.error;

  return (
    <>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          id="material-group-filter"
          label={t('materials.fields.group')}
          value={group}
          onChange={(event) => onChange('group', event.target.value)}
          options={(groups.data ?? []).map((item) => ({
            id: item.id,
            name: item.name,
          }))}
          placeholder={t(groups.isPending ? 'common.loading' : 'common.all')}
          disabled={groups.isPending || Boolean(groups.error)}
        />
        <Select
          id="material-level-filter"
          label={t('materials.fields.level')}
          value={level}
          onChange={(event) => onChange('level', event.target.value)}
          options={(levels.data ?? []).map((item) => ({
            id: item.id,
            name: materialLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t(levels.isPending ? 'common.loading' : 'common.all')}
          disabled={levels.isPending || Boolean(levels.error)}
        />
        <Select
          id="material-grade-filter"
          label={t('materials.fields.grade')}
          value={grade}
          onChange={(event) => onChange('grade', event.target.value)}
          options={(grades.data ?? []).map((item) => ({
            id: item.id,
            name: materialLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t('common.all')}
          disabled={!level || grades.isPending || Boolean(grades.error)}
        />
        <Select
          id="material-subject-filter"
          label={t('materials.fields.subject')}
          value={subject}
          onChange={(event) => onChange('subject', event.target.value)}
          options={(subjects.data ?? []).map((item) => ({
            id: item.id,
            name: materialLocalizedName(item.name, i18n.language),
          }))}
          placeholder={t(subjects.isPending ? 'common.loading' : 'common.all')}
          disabled={subjects.isPending || Boolean(subjects.error)}
        />
        <Select
          id="material-teacher-filter"
          label={t('materials.fields.teacher')}
          value={teacher}
          onChange={(event) => onChange('teacher', event.target.value)}
          options={(teachers.data ?? []).map((item) => ({
            id: item.id,
            name: item.name,
          }))}
          placeholder={t(teachers.isPending ? 'common.loading' : 'common.all')}
          disabled={teachers.isPending || Boolean(teachers.error)}
        />
        <Select
          id="material-filetype-filter"
          label={t('materials.fields.fileType')}
          value={fileType}
          onChange={(event) => onChange('fileType', event.target.value)}
          options={Object.entries(MATERIAL_FILE_TYPE).map(([key, value]) => ({
            id: String(value),
            name: t(`materials.fileTypes.${key}`),
          }))}
          placeholder={t('common.all')}
        />
      </div>
      {error && (
        <ErrorState
          error={error}
          onRetry={() => {
            void groups.refetch();
            void levels.refetch();
            if (level) void grades.refetch();
            void subjects.refetch();
            void teachers.refetch();
          }}
        />
      )}
      <Button variant="ghost" className="mt-3" onClick={onClear}>
        {t('common.clearFilters')}
      </Button>
    </>
  );
}
