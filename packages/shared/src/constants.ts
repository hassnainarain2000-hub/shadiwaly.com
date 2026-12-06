export const THEME_IDS = ['rose-royal', 'coral-sunset', 'dusty-rose-gold'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = 'rose-royal';

/**
 * Site wide defaults. These are stored in site_settings and can be changed
 * from the admin panel without a deploy. Nothing here is a plan or a price.
 */
export const DEFAULT_LIMITS = {
  profilesPerAccount: 15,
  photosPerProfile: 2,
  interestsPerDay: 10,
  adminContactButtonsPerDay: 10,
  newAccountInterestLimit: 3,
  newAccountWindowHours: 24,
  profileConfirmAfterDays: 90,
  verificationDocumentRetentionDays: 7,
} as const;

export const PROFILE_FOR_VALUES = [
  'self',
  'son',
  'daughter',
  'brother',
  'sister',
  'relative',
  'friend',
] as const;

export const MARITAL_STATUS_VALUES = [
  'never-married',
  'divorced',
  'widowed',
  'separated',
  'second-marriage',
] as const;

export const PHOTO_PRIVACY_VALUES = ['public', 'blurred', 'on-request'] as const;

export const CONTACT_MODE_VALUES = ['direct', 'via-admin'] as const;

export const PROFILE_STATUS_VALUES = [
  'draft',
  'pending',
  'live',
  'rejected',
  'paused',
  'married',
  'removed',
] as const;
