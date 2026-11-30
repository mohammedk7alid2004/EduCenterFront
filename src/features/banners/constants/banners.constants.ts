export const BANNER_FILE_TYPE = {
  image: 1,
  video: 2,
} as const;

export const BANNER_VALIDATION = {
  redirectLinkMax: 2048,
  maxImageBytes: 15 * 1024 * 1024,
  maxVideoBytes: 100 * 1024 * 1024,
  imageExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
  videoExtensions: ['.mp4', '.webm', '.mov', '.m4v'],
  imageMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
  videoMimes: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'],
  accept:
    'image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v',
} as const;

export const BANNER_FILTER_PARAMS = {
  startDateFrom: 'from',
  endDateTo: 'to',
  fileType: 'fileType',
} as const;
