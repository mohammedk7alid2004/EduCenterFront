export const CENTER_VALIDATION = {
  nameMax: 200,
  emailMax: 256,
  passwordMin: 6,
  maxImageBytes: 15 * 1024 * 1024,
  imageExtensions: ['.png', '.jpg', '.jpeg', '.webp', '.gif'],
  imageMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'],
  accept: 'image/png,image/jpeg,image/webp,image/gif',
} as const;
