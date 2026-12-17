export const MATERIAL_FILE_TYPE = {
  image: 1,
  pdf: 2,
  video: 3,
} as const;

export const MATERIAL_VALIDATION = {
  nameMax: 150,
  maxImageBytes: 15 * 1024 * 1024,
  maxPdfBytes: 50 * 1024 * 1024,
  maxVideoBytes: 200 * 1024 * 1024,
  imageExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
  pdfExtensions: ['.pdf'],
  videoExtensions: ['.mp4', '.webm', '.mov', '.m4v', '.avi', '.mkv'],
  imageMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
  pdfMimes: ['application/pdf', 'application/x-pdf'],
  videoMimes: [
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-m4v',
    'video/x-msvideo',
    'video/avi',
    'video/x-matroska',
  ],
  accept:
    'image/png,image/jpeg,image/webp,application/pdf,.pdf,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v,.avi,.mkv',
} as const;

// A video may be up to maxVideoBytes (200 MB). On a slow uplink that upload can take
// several minutes, so the request timeout must not be shorter than the size limit allows.
export const MATERIAL_UPLOAD_TIMEOUT_MS = 10 * 60 * 1000;

export const MATERIAL_FILTER_PARAMS = {
  group: 'group',
  level: 'level',
  grade: 'grade',
  subject: 'subject',
  teacher: 'teacher',
  fileType: 'fileType',
} as const;
