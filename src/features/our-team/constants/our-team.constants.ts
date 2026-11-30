export const OUR_TEAM_VALIDATION = {
  titleMax: 200,
  descriptionMax: 2000,
  platformMax: 100,
  urlMax: 500,
  maxImageBytes: 5 * 1024 * 1024,
  imageMimes: ['image/jpeg', 'image/png', 'image/jpg'] as const,
  imageExtensions: ['.jpg', '.jpeg', '.png'] as const,
  accept: 'image/png,image/jpeg,.png,.jpg,.jpeg',
} as const;

export const OUR_TEAM_FILE_NAMES = {
  export: 'OurTeams.xlsx',
  template: 'OurTeamsTemplate.xlsx',
} as const;
