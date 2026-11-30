import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MATERIAL_FILE_TYPE } from '../constants';
import type { MaterialDto } from '../types';
import { MaterialsTable } from './materials-table';

vi.mock('react-i18next', async () => ({
  ...(await vi.importActual<typeof import('react-i18next')>('react-i18next')),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}));

vi.mock('@/shared/hooks', () => ({
  useOnline: () => true,
  usePermission: () => () => true,
}));

vi.mock('../commands', () => ({
  useDeleteMaterials: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useToggleMaterialStatus: () => ({ mutate: vi.fn(), isPending: false }),
}));

function makeRow(id: string, fileType: number, fileName: string, contentType: string): MaterialDto {
  return {
    id,
    name: `Material ${id}`,
    groupId: 'g-1',
    groupName: 'Group A',
    levelId: 'l-1',
    levelName: { ar: 'ابتدائي', en: 'Primary School' },
    gradeId: 'gr-1',
    gradeName: { ar: 'الصف الثالث', en: 'Grade 3' },
    subjectId: 's-1',
    subjectName: { ar: 'رياضيات', en: 'Mathematics' },
    teacherId: 't-1',
    teacherName: 'MR. Mahmoud Alaa',
    fileUrl: `https://cdn.test/materials/${fileName}`,
    fileName,
    contentType,
    fileType,
    isActive: true,
    createdBy: 'Admin',
    createdAt: '2026-11-30T00:00:00Z',
    updatedBy: null,
    updatedAt: null,
  };
}

describe('MaterialsTable file-type actions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders dynamic file action per row type and invokes preview handler', () => {
    const onPreviewFile = vi.fn();
    const pdfRow = makeRow('1', MATERIAL_FILE_TYPE.pdf, 'sheet.pdf', 'application/pdf');
    const videoRow = makeRow('2', MATERIAL_FILE_TYPE.video, 'lesson.mp4', 'video/mp4');
    const imageRow = makeRow('3', MATERIAL_FILE_TYPE.image, 'diagram.png', 'image/png');

    render(
      <MaterialsTable
        rows={[pdfRow, videoRow, imageRow]}
        onView={vi.fn()}
        onEdit={vi.fn()}
        onPreviewFile={onPreviewFile}
      />,
    );

    const pdfButton = screen.getByRole('button', { name: 'materials.fileActions.openPdf' });
    const videoButton = screen.getByRole('button', { name: 'materials.fileActions.playVideo' });
    const imageButton = screen.getByRole('button', { name: 'materials.fileActions.viewImage' });

    fireEvent.click(pdfButton);
    expect(onPreviewFile).toHaveBeenCalledWith(pdfRow);

    fireEvent.click(videoButton);
    expect(onPreviewFile).toHaveBeenCalledWith(videoRow);

    fireEvent.click(imageButton);
    expect(onPreviewFile).toHaveBeenCalledWith(imageRow);
  });
});
