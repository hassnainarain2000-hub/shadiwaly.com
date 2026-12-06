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

/**
 * Authentication numbers from Step 4 of the PRD. One place so the API and the
 * screens always agree.
 */
export const AUTH_LIMITS = {
  passwordMin: 10,
  adminPasswordMin: 14,
  emailVerificationHours: 24,
  passwordResetMinutes: 30,
  loginLockAttempts: 5,
  loginLockMinutes: 15,
  otpLength: 6,
  otpMinutes: 5,
  otpResendsPerHour: 3,
  otpMaxAttempts: 5,
  otpLockMinutes: 15,
  accessTokenMinutes: 15,
  refreshTokenDays: 30,
  adminSessionHours: 8,
  adminEnrollMinutes: 10,
} as const;

/** Country codes offered in front of the phone field. */
export const DIAL_CODES = [
  { country: 'PK', dial: '+92' },
  { country: 'IN', dial: '+91' },
  { country: 'BD', dial: '+880' },
  { country: 'SA', dial: '+966' },
  { country: 'AE', dial: '+971' },
  { country: 'GB', dial: '+44' },
  { country: 'US', dial: '+1' },
  { country: 'CA', dial: '+1' },
] as const;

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
