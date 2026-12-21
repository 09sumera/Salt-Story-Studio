/** Planned MongoDB collection names. Schemas are introduced with their feature phases. */
export const COLLECTION_NAMES = [
  'admins',
  'services',
  'projects',
  'articles',
  'team_members',
  'industries',
  'site_settings',
  'faqs',
  'media',
] as const;

export type CollectionName = (typeof COLLECTION_NAMES)[number];
